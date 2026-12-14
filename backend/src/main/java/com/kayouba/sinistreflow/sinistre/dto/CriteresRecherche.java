package com.kayouba.sinistreflow.sinistre.dto;

import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;

/**
 * Filtres facultatifs de la liste des sinistres (null : pas de filtre).
 * recherche : texte libre cherché dans la référence et le nom du titulaire, sans tenir compte de la casse.
 */
public record CriteresRecherche(
        StatutSinistre statut,
        TypeSinistre type,
        Boolean tardive,
        String titulaire,
        String recherche) {

    /** Un texte vide ou composé d'espaces équivaut à « pas de recherche ». */
    public CriteresRecherche {
        recherche = (recherche == null || recherche.isBlank()) ? null : recherche.strip();
    }
}
