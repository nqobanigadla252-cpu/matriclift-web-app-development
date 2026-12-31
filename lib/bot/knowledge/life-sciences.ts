import type { SubjectKnowledge } from '../types'

export const lifeSciencesKnowledge: SubjectKnowledge = {
  subject: 'Life Sciences',
  topics: [
    {
      id: 'ls-dna',
      title: 'DNA and protein synthesis',
      keywords: ['dna', 'protein synthesis', 'genes', 'rna', 'codon', 'transcription', 'translation', 'mutation', 'base pairing'],
      explanation: 'DNA is a double helix of nucleotides — base pairs A–T and G–C. Protein synthesis: transcription copies a gene into mRNA in the nucleus; translation at the ribosome reads mRNA codons three bases at a time while tRNA brings the matching amino acids. Mutations are changes in the base sequence that can alter the protein made.',
      simpler: 'DNA is the recipe book. Transcription copies one recipe (mRNA); translation cooks it — tRNA delivers amino acids in the order the codons say.',
      example: 'DNA strand TAC GGA transcribes to mRNA AUG CCU — each base pairs with its complement (T→A, A→U, C→G, G→C).',
      quiz: [
        { question: 'DNA base pairing is:', options: ['A–G and T–C', 'A–T and G–C', 'A–U and G–C', 'A–A and T–T'], answerIndex: 1, explanation: 'Adenine pairs with thymine, guanine with cytosine.' },
        { question: 'Transcription happens in the:', options: ['Ribosome', 'Cytoplasm', 'Nucleus', 'Mitochondria'], answerIndex: 2, explanation: 'DNA stays in the nucleus; mRNA is made there and travels out.' },
        { question: 'A codon is made of:', options: ['1 base', '2 bases', '3 bases', '4 bases'], answerIndex: 2, explanation: 'Three mRNA bases code for one amino acid.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ls-meiosis',
      title: 'Meiosis and reproduction',
      keywords: ['meiosis', 'reproduction', 'gametes', 'crossing over', 'chromosomes', 'fertilisation', 'variation', 'haploid', 'diploid'],
      explanation: 'Meiosis makes gametes with half the chromosome number (haploid, n) from diploid cells (2n), through two divisions. Crossing over in prophase I and random arrangement in metaphase I create genetic variation. In humans meiosis produces sperm and eggs; fertilisation restores the diploid number. Nondisjunction can cause disorders like Down syndrome.',
      simpler: 'Meiosis halves the chromosome number so a sperm + egg add back to a full set. Shuffling chromosomes along the way makes every gamete different.',
      example: 'A human body cell (2n = 46) undergoes meiosis → 4 sperm cells, each n = 23. Fertilisation: 23 + 23 = 46 again.',
      quiz: [
        { question: 'Meiosis produces cells that are:', options: ['Diploid', 'Haploid', 'Identical to parent', 'Triploid'], answerIndex: 1, explanation: 'Gametes carry half the chromosome number — n.' },
        { question: 'Crossing over occurs in:', options: ['Prophase I', 'Metaphase II', 'Interphase', 'Telophase II'], answerIndex: 0, explanation: 'Homologous chromosomes swap segments during prophase of meiosis I.' },
        { question: 'The purpose of meiosis is to:', options: ['Repair tissue', 'Produce gametes with variation', 'Make identical cells', 'Double chromosomes'], answerIndex: 1, explanation: 'It creates genetically unique sex cells.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ls-genetics',
      title: 'Genetics and inheritance',
      keywords: ['genetics', 'inheritance', 'punnett', 'dominant', 'recessive', 'genotype', 'phenotype', 'monohybrid', 'dihybrid', 'blood groups'],
      explanation: 'Alleles are versions of a gene — dominant (capital) masks recessive. Genotype is the letter combination (BB, Bb, bb); phenotype is what shows. Use Punnett squares for monohybrid (one trait) and dihybrid crosses, and know sex-linked inheritance (like haemophilia on the X chromosome) and blood group genetics (codominant IA and IB).',
      simpler: 'Dominant wins, recessive hides. Letters are the recipe (genotype); the visible result is the phenotype. Draw a Punnett square to predict the children.',
      example: 'Bb × Bb cross: offspring ¼ BB : ½ Bb : ¼ bb — phenotypes 3 dominant : 1 recessive.',
      quiz: [
        { question: 'A heterozygous genotype is:', options: ['BB', 'Bb', 'bb', 'B'], answerIndex: 1, explanation: 'Hetero = different — one dominant, one recessive allele.' },
        { question: 'Phenotype refers to:', options: ['The letters', 'The physical expression', 'The chromosome number', 'The gametes'], answerIndex: 1, explanation: 'It is the trait you actually see.' },
        { question: 'Blood type AB shows:', options: ['Complete dominance', 'Codominance', 'Recessiveness', 'Sex-linkage'], answerIndex: 1, explanation: 'IA and IB are both expressed together — codominant.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ls-nervous',
      title: 'Nervous system and homeostasis',
      keywords: ['nervous', 'neuron', 'neurons', 'reflex', 'brain', 'homeostasis', 'kidney', 'kidneys', 'glucose', 'temperature', 'insulin'],
      explanation: 'Neurons carry electrical impulses; reflex arcs give fast automatic responses (receptor → sensory neuron → interneuron → motor neuron → effector). Homeostasis keeps internal conditions constant by negative feedback: insulin and glucagon control blood glucose; the kidneys filter blood and control water/salt balance; sweating and vasodilation cool the body.',
      simpler: 'Your body self-corrects like a thermostat: too much glucose → insulin brings it down; too hot → sweat and widen blood vessels.',
      example: 'After a sugary drink, blood glucose rises → pancreas releases insulin → liver stores glucose as glycogen → level falls back to normal.',
      quiz: [
        { question: 'A reflex arc bypasses the:', options: ['Receptor', 'Brain', 'Effector', 'Motor neuron'], answerIndex: 1, explanation: 'It goes straight through the spinal cord for speed — the brain finds out after.' },
        { question: 'Insulin lowers blood glucose by:', options: ['Releasing glucose', 'Converting glucose to glycogen', 'Blocking kidneys', 'Raising temperature'], answerIndex: 1, explanation: 'It pushes glucose into storage in liver and muscles.' },
        { question: 'Negative feedback means:', options: ['The response increases the change', 'The response reverses the change', 'No response', 'A permanent change'], answerIndex: 1, explanation: 'The body counteracts the change to restore balance.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ls-evolution',
      title: 'Evolution',
      keywords: ['evolution', 'natural selection', 'darwin', 'speciation', 'fossils', 'hominid', 'bipedalism', 'variation', 'common ancestor'],
      explanation: 'Populations have variation; individuals with helpful traits survive and reproduce more (natural selection), so the population changes over generations. Speciation forms new species when groups become isolated (geographically or reproductively). Evidence includes fossils, homologous structures and DNA. Human evolution traces bipedalism and brain enlargement through hominid fossils.',
      simpler: 'The environment picks winners: whoever survives better leaves more babies with their traits, and over time the whole population shifts.',
      example: 'Antibiotic resistance: a few bacteria survive the drug, reproduce, and soon the whole population is resistant — selection in action.',
      quiz: [
        { question: 'Natural selection acts on:', options: ['Individuals', 'Populations', 'Single genes', 'Extinct species'], answerIndex: 0, explanation: 'Individuals survive or not — but the population’s gene pool is what changes.' },
        { question: 'Speciation requires:', options: ['Migration only', 'Reproductive isolation', 'Bigger brains', 'Fossils'], answerIndex: 1, explanation: 'Once groups cannot interbreed, they become separate species.' },
        { question: 'Bipedalism means:', options: ['Using tools', 'Walking on two legs', 'Having a tail', 'Living in trees'], answerIndex: 1, explanation: 'Walking upright on two legs — a key hominid feature.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
