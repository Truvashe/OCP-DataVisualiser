import React from 'react';
import { useState,useRef } from 'react';
import {createPortal} from 'react-dom'
import './App.css';
import LineChartRealtime from './compos/LineChartRealTime.jsx';
import GaugeChartRealtime from './compos/GaugeChartRealtime.jsx';
import GaugeChartRealtimeMini from './compos/GaugeChartRealTimeMini.jsx';
import PieChart from './compos/PieChart.jsx';
import { elements } from 'chart.js';


function App() {
  return(
    <>
      {header()}

      <body>
        <div id="root"></div>
        <div id="portal-root"></div>

        {NewDisplay()}

        {OldDisplay()}

      </body>
    </>
    

  );
}

function header(){
  return(
    <div className="app-container">
      <header className="app-header">
        <title>Visualisation du Site JFC1</title>
        <h1>Analyse des Données de Production JFC1</h1>
      </header>
    </div>
  )
}

function NewDisplay(){
  return(
    <div className='default-box' id="map">
      <img src='/GUIDE/Cartographie_JFC1_(JFO).png'></img>
      
      {/**bacs ACS */}
      <Hotspot 
        id="bacs_ACS" 
        top="24%" 
        left="20%" 
        width="7%" 
        height="15%" 
      />

      {/**atelier sulfurique */}
      <Hotspot 
        id="atelier_sulfurique" 
        top="34%" 
        left="8%" 
        width="10%" 
        height="24%" 
      />

      {/**bacs soufre liquide */}
      <Hotspot 
        id="bacs_souffre_liquide" 
        top="42%" 
        left="20%" 
        width="7%" 
        height="15%" 
      />

      {/**UNITE EPAISSISSEMENT */}
      <Hotspot 
        id="epessissement_pulpe" 
        top="21.5%" 
        left="29.5%" 
        width="7.5%" 
        height="25%" 
      />

      {/**UNIE ATTAQUE */}
      <Hotspot 
        id="attaque_filtration" 
        top="25%" 
        left="39%" 
        width="7.5%" 
        height="16%" 
      />

      {/**ACP 29% */}
      <Hotspot 
        id="clarification_29" 
        top="46.5%" 
        left="38.5%" 
        width="10%" 
        height="13.5%" 
      />

      {/**JKL */}
      <Hotspot 
        id="clarifconcentration_JKL" 
        top="25%" 
        left="48.5%" 
        width="9%" 
        height="16%" 
      />

      {/**ACP 54% */}
      <Hotspot 
        id="clarification_54" 
        top="45%" 
        left="52.5%" 
        width="11%" 
        height="15%" 
      />

      {/**AMMONIAC */}
      <Hotspot 
        id="bacs_ammoniac" 
        top="22.5%" 
        left="61.5%" 
        width="7%" 
        height="12%" 
      />

      {/**FUEL */}
      <Hotspot 
        id="bacs_fuel_enrobant" 
        top="53.5%" 
        left="70.8%" 
        width="4%" 
        height="9%" 
      />

      {/**ENGRAIS */}
      <Hotspot 
        id="lignes_engrais" 
        top="28%" 
        left="70.5%" 
        width="4.7%" 
        height="19%" 
      />

      {/**HE05 06 */}
      <Hotspot 
        id="silos_HE05_HE06" 
        top="67%" 
        left="35%" 
        width="31%" 
        height="22%" 
      />

    </div>
  );
}

function HS_InfoBox({id , position}){

  return createPortal(
    <div
      className="hotspot-info-box"
      id={id}
          style={{
            position: 'absolute',
            top: position.top + 'px', 
            left: position.left + 'px',
            width: '50px',
            maxHeight: '200px',
            overflowY: 'auto',
            margin: '10px',
            padding: '10px',
            backgroundColor: 'white',
            border: '1px solid #ccc',
            borderRadius: '6px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            zIndex: 100,
          }}
    >
      {/*<h3>{id}</h3>*/}
      <div className="InfoBox-charts-container">
        <GChartMini
          unite={id}
          mesure="temperature"
          title="Température en C° temps réel"
          min="0"
          max="500"
        />
        <GChartMini
          unite={id}
          mesure="pression"
          title="pression en temps réel"
          min="0"
          max="3"
        />
      </div>
    </div>,
    document.getElementById('portal-root')
  );
}

function Hotspot({ id, top, left, width, height }) {

  const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState({top: '0', left: '0'})
  
  const hotspotRef = useRef(null);
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    clearTimeout(timeoutRef.current);
    setIsHovered(true);

    if (hotspotRef.current) {
      const rect = hotspotRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
      });
    }
  }

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 50);
  }



  return (
    <a
      className="hotspot"
      id={id}
      /*href={`#${id}`}*/
      ref={hotspotRef}
      style={{
        position: "absolute",
        top: top,
        left: left,
        width: width,
        height: height,
        backgroundColor: "rgba(255, 0, 0, 0.1)",
      }}
      
      onMouseEnter={() => {
        const element = document.getElementById(id);
        console.log("Hovering over", element);
        handleMouseEnter();
      }}
      onMouseLeave={() => {
        const element = document.getElementById(id);
        console.log("Leaving", element);
        handleMouseLeave();
      }}
    >
      {isHovered && <HS_InfoBox id={id} position={position}/>}

    </a>
  );
}

function OldDisplay()
{
  return (
    <div className="app-container">

      <main className="dashboard-grid">
        {/* Bloc : Bacs Souffre */}
        <section className="dashboard-section" id="bacs_souffre_liquide">
          <h2>Bacs de Souffre Liquide</h2>
          <div className="charts-container">
            <LChart unite="bacs_souffre_liquide" mesure="niveau_liquide" title="Niveau du liquide" />
            <LChart unite="bacs_souffre_liquide" mesure="temperature" title="Température sur une période (°C)" />
          </div>
        </section>

        {/*Atelier Sulfurique */}
        <section className="dashboard-section" id="atelier_sulfurique">
          <h2>Atelier Sulfurique</h2>
          <div className="charts-container">
            <LChart unite="atelier_sulfurique" mesure="pression" title="Pression sur une période (bar)" />
            <LChart unite="atelier_sulfurique" mesure="temperature" title="Température sur une période (°C)" />
          </div>
        </section>

        {/*Bacs ACS */}
        <section className="dashboard-section" id="bacs_ACS">
          <h2>Bacs ACS</h2>
          <div className="charts-container">
            <LChart unite="bacs_ACS" mesure="niveau_acide" title="Niveau de l'acide" />
            <LChart unite="bacs_ACS" mesure="temperature" title="Température sur une période (°C)" />
          </div>
        </section>

        {/*Epaississement */}
        <section className="dashboard-section" id="epessissement_pulpe">
          <div>
            <h2>Unitée epessissement de pulpe de phosphate</h2>
            <div className="charts-container">
              <LChart unite="epessissement_pulpe" mesure="concentration_solides" title="Concentration des solides" />
              <LChart unite="epessissement_pulpe" mesure="flux" title="flux" />
            </div>
          </div>
        </section>

        {/* Attaque filtration */}
        <section className="dashboard-section" id="attaque_filtration">
          <div>
            <h2>Unitée D'attaque filtration</h2>
            <div className="charts-container">
              <LChart unite="attaque_filtration" mesure="rendement" title="rendement" />
              <LChart unite="attaque_filtration" mesure="pression" title="pression" />
              <LChart unite="attaque_filtration" mesure="temperature" title="température" />
            </div>
          </div>
        </section>

        {/* ACP 29% */}
        <section className="dashboard-section" id="clarification_29">
          <div>
            <h2>clarification 29%</h2>
            <div className="charts-container">
              <LChart unite="clarification_29" mesure="niveau_acide" title="niveau d'acide" />
              <LChart unite="clarification_29" mesure="concentration" title="concentration" />
              <LChart unite="clarification_29" mesure="temperature" title="température" />
            </div>
          </div>
        </section>

        {/* JKL */}
        <section className="dashboard-section" id="concentration_JKL">
          <div>
            <h2>JKL</h2>
            <div className="charts-container">
              <LChart unite="concentration_JKL" mesure="concentration_entree" title="concentration d'entrée" />
              <LChart unite="concentration_JKL" mesure="concentration_sortie" title="concentration de sortie" />
              <LChart unite="concentration_JKL" mesure="debit_entree" title="debit d'entrée" />
              <LChart unite="concentration_JKL" mesure="debit_sortie" title="debit de sortie" />
            </div>
          </div>
        </section>

        {/* ACP 29% */}
        <section className="dashboard-section" id="clarification_54">
          <div>
            <h2>clarification 54%</h2>
            <div className="charts-container">
              <LChart unite="clarification_54" mesure="niveau_acide" title="niveau d'acide" />
              <LChart unite="clarification_54" mesure="concentration" title="concentration" />
              <LChart unite="clarification_54" mesure="temperature" title="température" />
            </div>
          </div>
        </section>

        {/*Bacs ammoniac */}
        <section className="dashboard-section" id="bacs_ammoniac">
          <h2>Bacs Ammoniac</h2>
          <div className="charts-container">
            <LChart unite="bacs_ammoniac" mesure="niveau_liquide" title="Niveau de l'acide" />
            <LChart unite="bacs_ammoniac" mesure="temperature" title="Température sur une période (°C)" />
          </div>
        </section>

        {/*Bacs fuel */}
        <section className="dashboard-section" id="bacs_fuel_enrobant">
          <h2>Bacs Fuel Enrobant</h2>
          <div className="charts-container">
            <LChart unite="bacs_fuel_enrobant" mesure="niveau_liquide" title="Niveau de l'acide" />
            <LChart unite="bacs_fuel_enrobant" mesure="temperature" title="Température sur une période (°C)" />
          </div>
        </section>

        {/*Ligne engrais */}
        <section className="dashboard-section" id="lignes_engrais">
          <h2>Lignes d'engrais</h2>
          <div className="charts-container">
            <LChart unite="lignes_engrais" mesure="debit_production" title="Debit de production" />
            <LChart unite="lignes_engrais" mesure="humidite" title="Humiditée" />
            <LChart unite="lignes_engrais" mesure="temperature" title="température" />
          </div>
        </section>

        {/*HE05 & HE06 */}
        <section className="dashboard-section" id="silos_HE05_HE06">
          <h2>HE05 & HE06</h2>
          <div className="charts-container">
            <LChart unite="silos_HE05_HE06" mesure="niveau_remplissage" title="Debit de production" />
          </div>
        </section>


      </main>
    </div>
  );
}

function LGChart({unite,mesure,title,min,max}){
  return(
    <div>
      {LChart(unite,mesure,title)}
      {GChart(unite,mesure,title,min,max)}
    </div>
  )
}

function LChart({unite,mesure,title}){
  return(
    <LineChartRealtime
          unite={unite}
          mesure={mesure}
          title={title}
        />
  );
}

function GChart({unite,mesure,title,min,max}){
  return(
    <GaugeChartRealtime
          unite={unite}
          mesure={mesure}
          title={title}
          min={min}
          max={max}
        />
  );
}

function GChartMini({unite,mesure,title,min,max}){
  return(
    <GaugeChartRealtimeMini
          unite={unite}
          mesure={mesure}
          title={title}
          min={min}
          max={max}
        />
  );
}

function PChart(unite,mesure,title){
  return(
    <PieChart
        unite={unite}
        mesure={mesure}
        title={title}
      />
  )
}

export default App;