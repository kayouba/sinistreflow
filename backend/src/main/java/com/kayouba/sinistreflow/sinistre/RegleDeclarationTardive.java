package com.kayouba.sinistreflow.sinistre;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Règle simplifiée : une déclaration faite plus de N jours (calendaires) après la survenance
 * est acceptée mais marquée tardive. Les délais sont paramétrables dans application.properties.
 */
@Component
public class RegleDeclarationTardive {

    private final int delaiJours;
    private final int delaiJoursVol;

    public RegleDeclarationTardive(
            @Value("${sinistreflow.declaration.delai-jours}") int delaiJours,
            @Value("${sinistreflow.declaration.delai-jours-vol}") int delaiJoursVol) {
        this.delaiJours = delaiJours;
        this.delaiJoursVol = delaiJoursVol;
    }

    public boolean estTardive(TypeSinistre type, LocalDate dateSurvenance, LocalDate dateDeclaration) {
        long joursEcoules = ChronoUnit.DAYS.between(dateSurvenance, dateDeclaration);
        int delai = (type == TypeSinistre.VOL) ? delaiJoursVol : delaiJours;
        return joursEcoules > delai;
    }
}
