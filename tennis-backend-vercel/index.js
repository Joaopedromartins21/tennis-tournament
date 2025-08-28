const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'tennis-tournament-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'tennis_tournament.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Courts table
  db.run(`CREATE TABLE IF NOT EXISTS courts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT,
    active BOOLEAN DEFAULT 1
  )`);

  // Bookings table
  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    court_id INTEGER NOT NULL,
    player1_id INTEGER NOT NULL,
    player2_id INTEGER,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (court_id) REFERENCES courts(id),
    FOREIGN KEY (player1_id) REFERENCES users(id),
    FOREIGN KEY (player2_id) REFERENCES users(id)
  )`);

  // Insert initial courts data
  db.get("SELECT COUNT(*) as count FROM courts", (err, row) => {
    if (err) {
      console.error('Error checking courts:', err);
      return;
    }
    
    if (row.count === 0) {
      const courts = [
        { name: 'Quadra Central', type: 'HARD', description: 'Quadra principal do torneio com arquibancadas' },
        { name: 'Quadra Norte', type: 'SYNTHETIC', description: 'Quadra secundária com piso sintético' },
        { name: 'Quadra Sul', type: 'CLAY', description: 'Quadra de saibro para jogos tradicionais' },
        { name: 'Quadra Leste', type: 'GRASS', description: 'Quadra de grama natural' },
        { name: 'Quadra Oeste', type: 'HARD', description: 'Quadra de piso duro para treinos' }
      ];

      const stmt = db.prepare("INSERT INTO courts (name, type, description) VALUES (?, ?, ?)");
      courts.forEach(court => {
        stmt.run(court.name, court.type, court.description);
      });
      stmt.finalize();
      console.log('Initial courts data loaded successfully!');
    }
  });
});

// JWT middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    // Validate input
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: 'Todos os campos são obrigatórios' });
    }

    // Check if user already exists
    db.get("SELECT id FROM users WHERE username = ? OR email = ?", [username, email], async (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Erro interno do servidor' });
      }

      if (row) {
        return res.status(400).json({ message: 'Usuário ou email já existe' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert new user
      db.run(
        "INSERT INTO users (username, email, password, first_name, last_name) VALUES (?, ?, ?, ?, ?)",
        [username, email, hashedPassword, firstName, lastName],
        function(err) {
          if (err) {
            console.error('Error creating user:', err);
            return res.status(500).json({ message: 'Erro ao criar usuário' });
          }

          res.status(201).json({ message: 'Usuário criado com sucesso' });
        }
      );
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.post('/api/auth/signin', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Usuário e senha são obrigatórios' });
    }

    db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Erro interno do servidor' });
      }

      if (!user) {
        return res.status(401).json({ message: 'Credenciais inválidas' });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Credenciais inválidas' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username, 
          email: user.email 
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        type: 'Bearer',
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name
      });
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Courts routes
app.get('/api/courts', authenticateToken, (req, res) => {
  db.all("SELECT * FROM courts WHERE active = 1", (err, courts) => {
    if (err) {
      console.error('Error fetching courts:', err);
      return res.status(500).json({ message: 'Erro ao buscar quadras' });
    }
    res.json(courts);
  });
});

// Bookings routes
app.post('/api/bookings', authenticateToken, (req, res) => {
  try {
    const { courtId, startTime, endTime } = req.body;
    const userId = req.user.id;

    if (!courtId || !startTime || !endTime) {
      return res.status(400).json({ message: 'Todos os campos são obrigatórios' });
    }

    // Check for conflicting bookings
    db.get(
      `SELECT id FROM bookings 
       WHERE court_id = ? 
       AND ((start_time <= ? AND end_time > ?) OR (start_time < ? AND end_time >= ?))`,
      [courtId, startTime, startTime, endTime, endTime],
      (err, conflict) => {
        if (err) {
          console.error('Error checking conflicts:', err);
          return res.status(500).json({ message: 'Erro ao verificar conflitos' });
        }

        if (conflict) {
          return res.status(400).json({ message: 'Horário já reservado para esta quadra' });
        }

        // Create booking
        db.run(
          "INSERT INTO bookings (court_id, player1_id, start_time, end_time) VALUES (?, ?, ?, ?)",
          [courtId, userId, startTime, endTime],
          function(err) {
            if (err) {
              console.error('Error creating booking:', err);
              return res.status(500).json({ message: 'Erro ao criar agendamento' });
            }

            res.status(201).json({ 
              message: 'Agendamento criado com sucesso',
              bookingId: this.lastID
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.get('/api/bookings', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  db.all(
    `SELECT b.*, c.name as court_name, c.type as court_type,
            u1.username as player1_username, u1.first_name as player1_first_name, u1.last_name as player1_last_name,
            u2.username as player2_username, u2.first_name as player2_first_name, u2.last_name as player2_last_name
     FROM bookings b
     JOIN courts c ON b.court_id = c.id
     JOIN users u1 ON b.player1_id = u1.id
     LEFT JOIN users u2 ON b.player2_id = u2.id
     WHERE b.player1_id = ? OR b.player2_id = ?
     ORDER BY b.start_time`,
    [userId, userId],
    (err, bookings) => {
      if (err) {
        console.error('Error fetching bookings:', err);
        return res.status(500).json({ message: 'Erro ao buscar agendamentos' });
      }
      res.json(bookings);
    }
  );
});

app.get('/api/bookings/available', authenticateToken, (req, res) => {
  db.all(
    `SELECT b.*, c.name as court_name, c.type as court_type,
            u1.username as player1_username, u1.first_name as player1_first_name, u1.last_name as player1_last_name
     FROM bookings b
     JOIN courts c ON b.court_id = c.id
     JOIN users u1 ON b.player1_id = u1.id
     WHERE b.player2_id IS NULL AND b.player1_id != ?
     ORDER BY b.start_time`,
    [req.user.id],
    (err, bookings) => {
      if (err) {
        console.error('Error fetching available bookings:', err);
        return res.status(500).json({ message: 'Erro ao buscar jogos disponíveis' });
      }
      res.json(bookings);
    }
  );
});

app.post('/api/bookings/:id/join', authenticateToken, (req, res) => {
  const bookingId = req.params.id;
  const userId = req.user.id;

  db.get("SELECT * FROM bookings WHERE id = ?", [bookingId], (err, booking) => {
    if (err) {
      console.error('Error fetching booking:', err);
      return res.status(500).json({ message: 'Erro ao buscar agendamento' });
    }

    if (!booking) {
      return res.status(404).json({ message: 'Agendamento não encontrado' });
    }

    if (booking.player2_id) {
      return res.status(400).json({ message: 'Este agendamento já tem um oponente' });
    }

    if (booking.player1_id === userId) {
      return res.status(400).json({ message: 'Você não pode se juntar ao seu próprio agendamento' });
    }

    db.run(
      "UPDATE bookings SET player2_id = ?, status = 'CONFIRMED' WHERE id = ?",
      [userId, bookingId],
      function(err) {
        if (err) {
          console.error('Error joining booking:', err);
          return res.status(500).json({ message: 'Erro ao se juntar ao agendamento' });
        }

        res.json({ message: 'Você se juntou ao agendamento com sucesso!' });
      }
    );
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Tennis Tournament API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Algo deu errado!' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;

