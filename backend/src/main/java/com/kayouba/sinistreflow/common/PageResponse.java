package com.kayouba.sinistreflow.common;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/**
 * Page de résultats exposée par l'API. On ne renvoie pas directement le Page de Spring Data :
 * son format JSON n'est pas garanti stable d'une version à l'autre et expose des détails internes.
 * Les pages sont numérotées à partir de 0.
 */
public record PageResponse<T>(List<T> elements, int page, int taille, long totalElements, int totalPages) {

    public static <E, T> PageResponse<T> depuis(Page<E> page, Function<E, T> conversion) {
        return new PageResponse<>(
                page.getContent().stream().map(conversion).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
