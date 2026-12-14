package com.kayouba.sinistreflow.contrat;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContratRepository extends JpaRepository<Contrat, Long> {

    /** Requête dérivée du nom de la méthode par Spring Data : WHERE titulaire = ? ORDER BY numero. */
    List<Contrat> findByTitulaireOrderByNumero(String titulaire);

    List<Contrat> findAllByOrderByNumero();
}
