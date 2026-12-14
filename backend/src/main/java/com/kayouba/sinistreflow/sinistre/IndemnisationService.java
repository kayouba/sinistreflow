package com.kayouba.sinistreflow.sinistre;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * Calcul de l'indemnisation (règle simplifiée) :
 * montantIndemnise = min(max(montantEstime - franchise, 0), plafond)
 */
@Service
public class IndemnisationService {

    public BigDecimal calculer(BigDecimal montantEstime, BigDecimal franchise, BigDecimal plafond) {
        BigDecimal apresFranchise = montantEstime.subtract(franchise).max(BigDecimal.ZERO);
        return apresFranchise.min(plafond);
    }
}
