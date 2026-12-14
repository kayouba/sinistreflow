package com.kayouba.sinistreflow.sinistre;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SinistreRepository extends JpaRepository<Sinistre, Long> {

    /**
     * Recherche avec filtres facultatifs : un paramètre null désactive le filtre correspondant.
     * Le tri et la pagination viennent du Pageable.
     * L'EntityGraph charge le contrat dans la même requête (jointure) au lieu d'une requête par ligne.
     */
    @EntityGraph(attributePaths = "contrat")
    @Query("""
            select s from Sinistre s
            where (:statut is null or s.statut = :statut)
              and (:type is null or s.type = :type)
              and (:tardive is null or s.declarationTardive = :tardive)
              and (:titulaire is null or s.contrat.titulaire = :titulaire)
            """)
    Page<Sinistre> rechercher(StatutSinistre statut, TypeSinistre type, Boolean tardive, String titulaire,
                              Pageable pageable);
}
