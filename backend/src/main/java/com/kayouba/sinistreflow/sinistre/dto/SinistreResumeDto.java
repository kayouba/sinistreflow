package com.kayouba.sinistreflow.sinistre.dto;

import com.kayouba.sinistreflow.sinistre.Sinistre;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Une ligne de liste : l'essentiel d'un dossier, sans historique. */
public record SinistreResumeDto(
        Long id,
        String reference,
        String numeroContrat,
        String titulaire,
        TypeSinistre type,
        LocalDate dateSurvenance,
        LocalDate dateDeclaration,
        BigDecimal montantEstime,
        StatutSinistre statut,
        boolean declarationTardive) {

    public static SinistreResumeDto depuis(Sinistre sinistre) {
        return new SinistreResumeDto(
                sinistre.getId(),
                sinistre.getReference(),
                sinistre.getContrat().getNumero(),
                sinistre.getContrat().getTitulaire(),
                sinistre.getType(),
                sinistre.getDateSurvenance(),
                sinistre.getDateDeclaration(),
                sinistre.getMontantEstime(),
                sinistre.getStatut(),
                sinistre.isDeclarationTardive());
    }
}
