package com.kayouba.sinistreflow.sinistre;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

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
              and (:recherche is null
                   or lower(s.reference) like lower(concat('%', :recherche, '%'))
                   or lower(s.contrat.titulaire) like lower(concat('%', :recherche, '%')))
            """)
    Page<Sinistre> rechercher(StatutSinistre statut, TypeSinistre type, Boolean tardive, String titulaire,
                              String recherche, Pageable pageable);

    long countByStatutIn(Collection<StatutSinistre> statuts);

    long countByDeclarationTardiveTrueAndStatutIn(Collection<StatutSinistre> statuts);

    /** Nombre de sinistres par type. Les types sans sinistre n'apparaissent pas dans le résultat. */
    @Query("select s.type as type, count(s) as nombre from Sinistre s group by s.type")
    List<NombreParType> compterParType();

    /** Projection Spring Data : une interface dont les getters correspondent aux alias de la requête. */
    interface NombreParType {
        TypeSinistre getType();

        long getNombre();
    }
}
