# Ateliê Norte — demo de CRUD Python + SQL

Estudo conceitual para uma oportunidade Workana de cadastro e gestão de registros. A marca e todos os produtos são fictícios. A página pública roda de forma independente no navegador; ela usa `localStorage`, e deixa claro que os dados ficam só neste dispositivo.

## Prévia pública

`https://tufenor.github.io/portfolio/demos/crud-workana-python-sql-20261129/`

## Executar a API Python + SQLite

Requer Python 3.10+ e nenhuma biblioteca externa:

```bash
python server.py
```

Abra `http://127.0.0.1:8765/`. Quando a API local responde, a interface usa os endpoints Python e o banco SQLite criado em `instance/catalog-demo.sqlite3`; em GitHub Pages, a prévia usa armazenamento local do navegador.

Endpoints demonstrados: `GET/POST /api/items`, `PUT/DELETE /api/items/{id}` e `POST /api/reset`.

## Interações da prévia

- adicionar, editar e excluir produtos;
- pesquisar por nome ou código e filtrar por categoria ou estoque baixo;
- ver totais derivados dos registros;
- exportar a visualização para CSV;
- restaurar os dados fictícios.

Os registros não são enviados ao servidor quando a página é hospedada no GitHub Pages. O servidor incluído é um exemplo didático local, não uma aplicação pronta para produção, autenticação, multiusuário, dados sensíveis ou implantação de cliente. O escopo final, entidade, permissões, instalação e critérios de aceite desta oportunidade ainda precisam ser confirmados.
