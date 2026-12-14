package com.kayouba.sinistreflow.sinistre;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface HistoriqueStatutRepository extends JpaRepository<HistoriqueStatut, Long> {

    /** Lignes d'historique vers les statuts donnés, avec leur sinistre chargé dans la même requête. */
    @Query("select h from HistoriqueStatut h join fetch h.sinistre where h.nouveauStatut in :statuts")
    List<HistoriqueStatut> findAvecSinistreParNouveauStatut(Collection<StatutSinistre> statuts);
}
