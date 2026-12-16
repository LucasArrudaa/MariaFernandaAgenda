# AgendaMaria — Presente para a Maria Fernanda

> **Aviso de privacidade:** Este é um aplicativo **100% privado e exclusivo**, criado como presente para a minha namorada, **Maria Fernanda**. O acesso é bloqueado para uma única conta autenticada (sem cadastro público e com trava no banco de dados via RLS) — este repositório existe apenas para hospedar o projeto e registrar o trabalho desenvolvido.

---

## A história por trás do projeto

A rotina da Maria Fernanda é simplesmente maluca — dividindo o dia entre **Faculdade**, **Igreja**, **Trabalho** e **vida pessoal**, era fácil perder prazos ou espalhar anotações em vários lugares diferentes.

Decidi criar, do zero e sob medida para ela, um aplicativo pessoal instalável no celular, tablet e computador (PWA), com a paleta **Azul Serenity + Off-white**, ícone próprio **`MF`** na tela inicial e sincronização em tempo real entre todos os aparelhos dela.

---

## O que o aplicativo faz

- **Hoje:** saudação dinâmica (`Bom dia / Boa tarde / Boa noite, Maria Fernanda`), barra de progresso diário, filtro por contexto e organização automática de pendências atrasadas, abertas e concluídas.
- **Tarefas:** busca por título e filtros rápidos (`Abertas`, `Concluídas`, `Canceladas`, `Só tarefas`, `Compromissos`).
- **Agenda:** visualizações **Dia** (com linha do horário atual em tempo real), **Semana** (3 dias no celular, 7 dias no tablet/PC) e **Mês**.
- **Projetos:** espaço para organizar matérias da faculdade, ministérios da igreja, demandas do trabalho e metas pessoais (`Ativos` e `Arquivados`).
- **Nova atividade (`+`):** criação de tarefas e compromissos com data, horário, contexto, projeto vinculado, prioridade (`Baixa`, `Média`, `Alta`), repetição automática, lembretes e descrição.
- **Multi-dispositivo em tempo real:** adicionou ou concluiu algo no tablet, aparece instantaneamente no celular e no computador.

---

## Stack utilizada

- **Front-end:** React, TypeScript, Vite e Tailwind CSS v4
- **PWA:** `vite-plugin-pwa` (instalável no iOS, Android e Desktop com ícone `MF`)
- **Back-end & Realtime:** Supabase (Auth, PostgreSQL com Row Level Security travado exclusivamente na conta dela e Supabase Realtime)
- **Deploy:** Vercel

---

*Feito com carinho para facilitar um pouco a rotina maluca da Maria Fernanda.*
