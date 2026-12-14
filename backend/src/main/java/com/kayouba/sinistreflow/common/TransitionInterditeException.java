package com.kayouba.sinistreflow.common;

/** Changement de statut non prévu par le workflow. Renvoyée en 409 (conflit avec l'état actuel du dossier). */
public class TransitionInterditeException extends MetierException {

    public TransitionInterditeException(String message) {
        super("TRANSITION_INTERDITE", message);
    }
}
