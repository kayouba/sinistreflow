package com.kayouba.sinistreflow.dashboard;

import com.kayouba.sinistreflow.sinistre.TypeSinistre;

import java.util.List;

/**
 * Indicateurs du tableau de bord gestionnaire.
 * Le délai moyen et le taux d'acceptation sont null tant qu'aucun dossier n'a reçu de décision.
 */
public record DashboardDto(
        long dossiersTotal,
        long dossiersEnCours,
        long declarationsTardivesEnCours,
        Double delaiMoyenTraitementJours,
        Double tauxAcceptation,
        List<RepartitionType> repartitionParType) {

    public record RepartitionType(TypeSinistre type, long nombre) {
    }
}
