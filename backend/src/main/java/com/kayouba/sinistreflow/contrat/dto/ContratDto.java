package com.kayouba.sinistreflow.contrat.dto;

import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.contrat.TypeContrat;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Contrat tel qu'exposé par l'API, garanties comprises (triées dans l'ordre de l'enum). */
public record ContratDto(
        Long id,
        String numero,
        TypeContrat type,
        String titulaire,
        LocalDate dateDebut,
        LocalDate dateFin,
        StatutContrat statut,
        List<TypeSinistre> garanties,
        BigDecimal franchise,
        BigDecimal plafond) {

    public static ContratDto depuis(Contrat contrat) {
        return new ContratDto(
                contrat.getId(),
                contrat.getNumero(),
                contrat.getType(),
                contrat.getTitulaire(),
                contrat.getDateDebut(),
                contrat.getDateFin(),
                contrat.getStatut(),
                contrat.getGaranties().stream().sorted().toList(),
                contrat.getFranchise(),
                contrat.getPlafond());
    }
}
