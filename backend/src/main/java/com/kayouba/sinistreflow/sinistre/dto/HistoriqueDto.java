package com.kayouba.sinistreflow.sinistre.dto;

import com.kayouba.sinistreflow.sinistre.HistoriqueStatut;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;

import java.time.LocalDateTime;

public record HistoriqueDto(
        StatutSinistre ancienStatut,
        StatutSinistre nouveauStatut,
        String auteur,
        String commentaire,
        LocalDateTime date) {

    public static HistoriqueDto depuis(HistoriqueStatut ligne) {
        return new HistoriqueDto(
                ligne.getAncienStatut(),
                ligne.getNouveauStatut(),
                ligne.getAuteur(),
                ligne.getCommentaire(),
                ligne.getDate());
    }
}
