import './App.css'

const OUTPUT_BASE = import.meta.env.VITE_OUTPUT_BASE ?? '/output'

function Figure({ title, subtitle, src, href = src }) {
  return (
    <figure className="figure">
      <a className="figureMedia" href={href} target="_blank" rel="noreferrer">
        <img loading="lazy" src={src} alt={title} />
      </a>
      <figcaption className="figureCaption">
        <div className="figureTitle">{title}</div>
        {subtitle ? <div className="figureSubtitle">{subtitle}</div> : null}
      </figcaption>
    </figure>
  )
}

function Callout({ title, children }) {
  return (
    <section className="callout" aria-label={title}>
      <div className="calloutTitle">{title}</div>
      <div className="calloutBody">{children}</div>
    </section>
  )
}

function App() {
  return (
    <div className="posterPage" role="document" aria-label="Poster A1">
      <header className="posterHeader">
        <div className="posterTitleBlock">
          <div className="posterKicker">Analiza sieci interpelacji poselskich (Sejm RP, 2025)</div>
          <h1 className="posterTitle">Współautorstwo interpelacji jako sieć współpracy</h1>
          <div className="posterMeta">
            <span>Okres: 01.01.2025–31.12.2025</span>
          </div>

          <div className="posterIntro" aria-label="Wprowadzenie">
            <div className="posterIntroBlock">
              <div className="summaryTitle">Definicja i dane</div>
              <ul className="summaryList">
                <li>
                  <strong>Interpelacja</strong>: pisemne zapytanie posła do członka rządu (może być składane grupowo).
                </li>
                <li>
                  <strong>Model sieci</strong>: węzeł = poseł, krawędź = wspólna interpelacja, waga = liczba wspólnych
                  interpelacji.
                </li>
                <li>
                  <strong>Zakres</strong>: 01.01.2025–31.12.2025, X kadencja Sejmu RP
                </li>
              </ul>
            </div>
            <div className="posterIntroBlock">
              <div className="summaryTitle">Problem badawczy</div>
              <ul className="summaryList">
                <li>
                  <strong>Struktura</strong>: czy sieć jest spójna, jak gęsta i jak klastruje się współpraca?
                </li>
                <li>
                  <strong>Współpraca klubów</strong>: które kluby najczęściej współdziałają?
                </li>
                <li>
                  <strong>Kluczowi aktorzy</strong>: kto pośredniczy między grupami współautorstwa?
                </li>
                <li>
                  <strong>Czas</strong>: jak zmienia się aktywność w trakcie roku?
                </li>
              </ul>
            </div>
          </div>
        </div>

        <aside className="posterSummary" aria-label="Kluczowe cechy sieci">
          <div className="summaryTitle">Kluczowe cechy sieci (NetworkX)</div>
          <div className="statsGrid statsGridCompact" role="table" aria-label="Network statistics">
            <div className="stat">
              <div className="statK">Węzły</div>
              <div className="statV">327</div>
            </div>
            <div className="stat">
              <div className="statK">Krawędzie</div>
              <div className="statV">5016</div>
            </div>
            <div className="stat">
              <div className="statK">Gęstość</div>
              <div className="statV">0.094</div>
            </div>
            <div className="stat">
              <div className="statK">Składowe</div>
              <div className="statV">50</div>
            </div>
            <div className="stat">
              <div className="statK">GCC</div>
              <div className="statV">276</div>
            </div>
            <div className="stat">
              <div className="statK">Klasteryzacja</div>
              <div className="statV">0.574</div>
            </div>
          </div>
          <div className="calloutNote">GCC = największa składowa spójna.</div>
        </aside>
      </header>

      <main className="posterGrid" aria-label="Poster content">
        <section className="panel">
          <div className="panelHeader">
            <div className="panelTitle">01 | Wizualizacja sieci</div>
            <div className="panelSubtitle">Sieć współautorstwa interpelacji (PyVis)</div>
          </div>
          <div className="panelBody grid1">
            <Figure
              title="Sieć współautorstwa (PyVis)"
              subtitle="zrzut z interaktywnej wizualizacji `network.html`"
              src={`${OUTPUT_BASE}/18_pyvis_network.png`}
            />
          </div>
        </section>

        <section className="panel">
          <div className="panelHeader">
            <div className="panelTitle">02 | Pośrednictwo</div>
            <div className="panelSubtitle">Top 10 pośredników (betweenness centrality)</div>
          </div>
          <div className="panelBody grid1">
            <Figure
              title="Top 10 – pośrednictwo (betweenness)"
              subtitle="aktorzy łączący fragmenty sieci współautorstwa"
              src={`${OUTPUT_BASE}/16_betweenness_top10.png`}
            />
          </div>
        </section>

        <section className="panel panelWide">
          <div className="panelHeader">
            <div className="panelTitle">05 | Współpraca klub–klub</div>
            <div className="panelSubtitle">Macierz współpracy i graf agregacji (waga = suma wspólnych interpelacji)</div>
          </div>
          <div className="panelBody grid2">
            <Figure
              title="Macierz współpracy klub×klub"
              subtitle="bez log; kolor = suma wag współautorstw"
              src={`${OUTPUT_BASE}/09_heatmap_club_club.png`}
            />
            <Figure
              title="Graf współpracy klubów"
              subtitle="krawędź = łączna współpraca klubów (suma wag)"
              src={`${OUTPUT_BASE}/12_club_aggregation_graph.png`}
            />
            <Callout title="Najsilniejsze relacje między klubami (Top)">
              <div className="calloutLead">
                Najsilniejsza para: <strong>Centrum – Polska2050</strong> (suma wag: <strong>915</strong>).
              </div>
              <ol className="calloutList">
                <li>
                  <strong>Centrum – Polska2050</strong> (915)
                </li>
                <li>
                  <strong>Konfederacja – PiS</strong> (276)
                </li>
                <li>
                  <strong>KO – Lewica</strong> (229)
                </li>
                <li>
                  <strong>Polska2050 – niez.</strong> (159)
                </li>
                <li>
                  <strong>Demokracja – PiS</strong> (147)
                </li>
              </ol>
            </Callout>
          </div>
        </section>

        <section className="panel panelWide">
          <div className="panelHeader">
            <div className="panelTitle">06 | Zmienność w czasie</div>
            <div className="panelSubtitle">Ewolucja liczby interpelacji (trend tygodniowy) oraz najważniejsze wnioski</div>
          </div>
          <div className="panelBody grid2">
            <div className="stack">
              <Figure
                title="Ewolucja liczby interpelacji"
                subtitle="trend tygodniowy (średnia krocząca 4 tyg.)"
                src={`${OUTPUT_BASE}/14_interpellations_intensity_weekly.png`}
              />
            </div>

            <div className="stack">
              <Callout title="Najważniejsze wnioski">
                <ul className="calloutBullets">
                  <li>
                    Sieć współautorstwa nie jest w pełni spójna: <strong>50</strong> składowych, największa (GCC) ma <strong>276</strong> posłów.
                  </li>
                  <li>
                    Podział na <strong>podgrupę rządową i opozycyjną</strong> jest widoczny w strukturze współpracy.
                  </li>
                  <li>
                    Community Louvain tylko częściowo pokrywają się z blokami: <strong>NMI≈0.47</strong>, <strong>ARI≈0.47</strong>.
                  </li>
                  <li>
                    Najsilniejsza współpraca między klubami to <strong>Centrum – Polska2050</strong> (suma wag: <strong>915</strong>), dalej m.in. <strong>Konfederacja – PiS</strong> (276), <strong>KO – Lewica</strong> (229).
                  </li>
                  <li>
                    Na wykresie czasu widać okresy obniżonej aktywności — <strong>przed wakacjami</strong> trend spada, potem wraca (warto wiązać z kalendarzem prac/sezonowością).
                  </li>
                </ul>
              </Callout>
            </div>
          </div>
        </section>

      </main>

    </div>
  )
}

export default App
