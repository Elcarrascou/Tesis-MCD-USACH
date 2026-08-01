import type { Slide, DocSection } from '../types'

// ════════════════════════════════════════════════════════════
// Páginas /presentacion y /anteproyecto
// ════════════════════════════════════════════════════════════

export const SLIDES: Slide[] = [
  { num: '01', title: 'Portada',             color: '#009A93' },
  { num: '02', title: 'Introducción',         color: '#E37200' },
  { num: '03', title: 'Problemática',         color: '#6b21a8' },
  { num: '04', title: 'Hipótesis',            color: '#1a7a3c' },
  { num: '05', title: 'Marco Teórico',        color: '#009A93' },
  { num: '06', title: 'Arquitectura',         color: '#E37200' },
  { num: '07', title: 'Modelos ML',           color: '#009A93' },
  { num: '08', title: 'Agente IA',            color: '#6b21a8' },
  { num: '09', title: 'Stack tecnológico',    color: '#1a7a3c' },
  { num: '10', title: 'Resultados esperados', color: '#E37200' },
  { num: '11', title: 'Conclusiones',         color: '#009A93' },
  { num: '12', title: 'Preguntas',            color: '#4f4f4f' },
]

export const ANTEPROYECTO_SECTIONS: DocSection[] = [
  { num: '1.', title: 'Resumen',                              done: true },
  { num: '2.', title: 'Introducción',                         done: true },
  { num: '3.', title: 'Hipótesis y objetivo general',         done: true },
  { num: '4.', title: 'Marco teórico: mercados y portafolios', done: true },
  { num: '5.', title: 'ML aplicado a predicción financiera',  done: true },
  { num: '6.', title: 'IA aplicada a la gestión financiera',  done: true },
  { num: '7.', title: 'Sistemas web y arquitectura',          done: true },
  { num: '8.', title: 'Referencias bibliográficas',           done: true },
]

export const PRESENTATION_STATS = [
  { val: '12', label: 'Láminas planificadas' },
  { val: '6',  label: 'Secciones temáticas' },
  { val: '15', label: 'Min. estimados' },
]
