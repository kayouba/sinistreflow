package com.kayouba.sinistreflow.contrat;

import com.kayouba.sinistreflow.contrat.dto.ContratDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/contrats")
@Tag(name = "Contrats")
public class ContratController {

    private final ContratService contratService;

    public ContratController(ContratService contratService) {
        this.contratService = contratService;
    }

    @GetMapping
    @Operation(summary = "Contrats d'un sociétaire (tous les contrats si le titulaire est omis)")
    public List<ContratDto> lister(@RequestParam(required = false) String titulaire) {
        return contratService.lister(titulaire);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un contrat et de ses garanties")
    public ContratDto detail(@PathVariable Long id) {
        return contratService.detail(id);
    }
}
