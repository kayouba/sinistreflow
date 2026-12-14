package com.kayouba.sinistreflow.common;

/**
 * Base des exceptions métier : chacune porte un code stable (ex. CONTRAT_INACTIF)
 * que le frontend peut exploiter, et un message lisible par l'utilisateur.
 * Ce sont des RuntimeException : pas besoin de les déclarer dans chaque signature.
 */
public abstract class MetierException extends RuntimeException {

    private final String code;

    protected MetierException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
