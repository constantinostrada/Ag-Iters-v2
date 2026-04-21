/**
 * LAYER: Interfaces — Next.js Page (Server Component)
 *
 * Root landing page for Ag-Iters-v2.
 * Renders a minimal UI and documents the available REST API.
 */

import styles from './page.module.css';

export default function HomePage() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Ag-Iters-v2</h1>
        <p className={styles.subtitle}>
          A production-ready Next.js + TypeScript boilerplate built on Clean Architecture.
        </p>
      </header>

      <section className={styles.section}>
        <h2>REST API — Iterations</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Method</th>
              <th>Endpoint</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/iterations</code></td>
              <td>List all iterations (optional <code>?status=</code> filter)</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/iterations</code></td>
              <td>Create a new iteration</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/iterations/[id]</code></td>
              <td>Get a single iteration</td>
            </tr>
            <tr>
              <td><code>PATCH</code></td>
              <td><code>/api/iterations/[id]</code></td>
              <td>Update title and/or description</td>
            </tr>
            <tr>
              <td><code>DELETE</code></td>
              <td><code>/api/iterations/[id]</code></td>
              <td>Delete an iteration</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/iterations/[id]/status</code></td>
              <td>Transition status: <code>start</code> | <code>complete</code> | <code>cancel</code></td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className={styles.section}>
        <h2>Clean Architecture Layers</h2>
        <ul className={styles.layers}>
          <li>
            <strong>domain/</strong> — Entities, Value Objects, Domain Services, Repository Interfaces
          </li>
          <li>
            <strong>application/</strong> — Use Cases, DTOs, Mappers, Port Interfaces
          </li>
          <li>
            <strong>infrastructure/</strong> — Repository Implementations, External Clients
          </li>
          <li>
            <strong>interfaces/</strong> — HTTP Controllers, Route Handlers, DI Container
          </li>
        </ul>
      </section>

      <footer className={styles.footer}>
        <p>
          See <code>README.md</code> and <code>CLAUDE.md</code> for full architecture guidelines.
        </p>
      </footer>
    </main>
  );
}
