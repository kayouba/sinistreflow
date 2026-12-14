package com.kayouba.sinistreflow.sinistre.dto;

import com.kayouba.sinistreflow.contrat.dto.ContratDto;
import com.kayouba.sinistreflow.sinistre.Sinistre;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Le dossier complet : contrat associé et historique du plus ancien au plus récent. */
public record SinistreDetailDto(
        Long id,
        String reference,
        TypeSinistre type,
        LocalDate dateSurvenance,
        LocalDate dateDeclaration,
        String lieu,
        String description,
        BigDecimal montantEstime,
        BigDecimal montantIndemnise,
        StatutSinistre statut,
        boolean declarationTardive,
        ContratDto contrat,
        List<HistoriqueDto> historique) {

    public static SinistreDetailDto depuis(Sinistre sinistre) {
        return new SinistreDetailDto(
                sinistre.getId(),
                sinistre.getReference(),
                sinistre.getType(),
                sinistre.getDateSurvenance(),
                sinistre.getDateDeclaration(),
                sinistre.getLieu(),
                sinistre.getDescription(),
                sinistre.getMontantEstime(),
                sinistre.getMontantIndemnise(),
                sinistre.getStatut(),
                sinistre.isDeclarationTardive(),
                ContratDto.depuis(sinistre.getContrat()),
                sinistre.getHistorique().stream().map(HistoriqueDto::depuis).toList());
    }
}
