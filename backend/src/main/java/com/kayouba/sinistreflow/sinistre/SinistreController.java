package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.PageResponse;
import com.kayouba.sinistreflow.sinistre.dto.CriteresRecherche;
import com.kayouba.sinistreflow.sinistre.dto.DeclarationRequest;
import com.kayouba.sinistreflow.sinistre.dto.SinistreDetailDto;
import com.kayouba.sinistreflow.sinistre.dto.SinistreResumeDto;
import com.kayouba.sinistreflow.sinistre.dto.TransitionRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.Set;

/**
 * Couche HTTP uniquement : lit la requête, appelle un service, renvoie un DTO.
 * Aucune règle métier ici.
 */
@RestController
@RequestMapping("/api/sinistres")
@Tag(name = "Sinistres")
public class SinistreController {

    private final DeclarationService declarationService;
    private final SinistreService sinistreService;

    public SinistreController(DeclarationService declarationService, SinistreService sinistreService) {
        this.declarationService = declarationService;
        this.sinistreService = sinistreService;
    }

    @PostMapping
    @Operation(summary = "Déclarer un sinistre",
            description = "422 si le contrat est inactif, la date hors période ou la garantie non couverte.")
    public ResponseEntity<SinistreDetailDto> declarer(@Valid @RequestBody DeclarationRequest demande) {
        SinistreDetailDto cree = declarationService.declarer(demande);
        // 201 Created avec l'en-tête Location qui pointe vers la nouvelle ressource
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(cree.id()).toUri();
        return ResponseEntity.created(location).body(cree);
    }

    @GetMapping
    @Operation(summary = "Liste filtrable et paginée des sinistres",
            description = "Filtres facultatifs ; recherche porte sur la référence et le titulaire. Pagination à partir de 0 ; tri par défaut : date de déclaration décroissante.")
    public PageResponse<SinistreResumeDto> rechercher(
            @RequestParam(required = false) StatutSinistre statut,
            @RequestParam(required = false) TypeSinistre type,
            @RequestParam(required = false) Boolean tardive,
            @RequestParam(required = false) String titulaire,
            @RequestParam(required = false) String recherche,
            @ParameterObject
            @PageableDefault(size = 10, sort = "dateDeclaration", direction = Sort.Direction.DESC) Pageable pageable) {
        return sinistreService.rechercher(new CriteresRecherche(statut, type, tardive, titulaire, recherche), pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un sinistre avec son contrat et son historique")
    public SinistreDetailDto detail(@PathVariable Long id) {
        return sinistreService.detail(id);
    }

    @PostMapping("/{id}/transitions")
    @Operation(summary = "Changer le statut d'un sinistre",
            description = "409 si la transition n'est pas prévue par le workflow ; 422 si un refus n'a pas de motif.")
    public SinistreDetailDto changerStatut(@PathVariable Long id, @Valid @RequestBody TransitionRequest demande) {
        return sinistreService.changerStatut(id, demande);
    }

    @GetMapping("/{id}/transitions-possibles")
    @Operation(summary = "Statuts accessibles depuis le statut actuel")
    public Set<StatutSinistre> transitionsPossibles(@PathVariable Long id) {
        return sinistreService.transitionsPossibles(id);
    }
}
