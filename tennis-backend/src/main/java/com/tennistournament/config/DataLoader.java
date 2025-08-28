package com.tennistournament.config;

import com.tennistournament.entity.Court;
import com.tennistournament.repository.CourtRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private CourtRepository courtRepository;

    @Override
    public void run(String... args) throws Exception {
        // Load initial courts data
        if (courtRepository.count() == 0) {
            Court court1 = new Court("Quadra Central", "Quadra principal do torneio com arquibancadas", Court.CourtType.HARD);
            Court court2 = new Court("Quadra Norte", "Quadra secundária com piso sintético", Court.CourtType.SYNTHETIC);
            Court court3 = new Court("Quadra Sul", "Quadra de saibro para jogos tradicionais", Court.CourtType.CLAY);
            Court court4 = new Court("Quadra Leste", "Quadra de grama natural", Court.CourtType.GRASS);
            Court court5 = new Court("Quadra Oeste", "Quadra de piso duro para treinos", Court.CourtType.HARD);

            courtRepository.save(court1);
            courtRepository.save(court2);
            courtRepository.save(court3);
            courtRepository.save(court4);
            courtRepository.save(court5);

            System.out.println("Initial courts data loaded successfully!");
        }
    }
}

