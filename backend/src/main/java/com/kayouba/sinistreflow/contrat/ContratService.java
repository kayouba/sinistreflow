package com.kayouba.sinistreflow.contrat;

import com.kayouba.sinistreflow.common.RessourceIntrouvableException;
import com.kayouba.sinistreflow.contrat.dto.ContratDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ContratService {

    private final ContratRepository contratRepository;

    public ContratService(ContratRepository contratRepository) {
        this.contratRepository = contratRepository;
    }

    /** Contrats d'un sociétaire, ou tous les contrats si aucun titulaire n'est précisé. */
    public List<ContratDto> lister(String titulaire) {
        List<Contrat> contrats = (titulaire == null)
                ? contratRepository.findAllByOrderByNumero()
                : contratRepository.findByTitulaireOrderByNumero(titulaire);
        return contrats.stream().map(ContratDto::depuis).toList();
    }

    public ContratDto detail(Long id) {
        return ContratDto.depuis(trouver(id));
    }

    /** Utilisé aussi par la déclaration de sinistre. */
    public Contrat trouver(Long id) {
        return contratRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("CONTRAT_INTROUVABLE",
                        "Aucun contrat avec l'identifiant " + id + "."));
    }
}
