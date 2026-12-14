package com.kayouba.sinistreflow.sinistre;

/**
 * Statuts d'un dossier de sinistre. Les transitions autorisées entre ces statuts
 * sont définies à un seul endroit : SinistreWorkflow.
 */
public enum StatutSinistre {
    DECLARE,
    EN_INSTRUCTION,
    EXPERTISE,
    ACCEPTE,
    REFUSE,
    INDEMNISE,
    CLOS
}
