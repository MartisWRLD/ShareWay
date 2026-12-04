Registrierung

------------------

- Nutzer gibt gewünschte Account Daten ein (Email, Passwort)
- Weiterleitung auf Account Erstellungs Seite (Name, Telefonnummer, Profilbild, Biografie)
- Senden der eingegebenen Daten an Backend
- Verification Email an Email gesendet mit Code / Link (optionales Feature)
- Weiterleitung an Main Page

----------------

Login

-----------------

- Nutzer gibt Daten in Frontend ein (Email, Passwort)
- Daten werden mit Daten von Datenbank verglichen --> falls vorhanden, Weiterleitung auf Main Page
          falls nicht --> Weiterleitung auf Registrierung

----------------

Nutzerprofil bearbeiten

---------------------

- Button in Profil Tab zum bearbeiten drücken
- Möglichkeiten zu bearbeiten (Name, Telefonnummer, Email, Passwort, Bio, Profilbild)
- Senden der Bearbeiteten Daten an die Datenbank
- Möglichkeit zum Hinzufügen von Fahrzeugen (Marke, Modell, Farbe, Nummernschild, Sitzplätze)
- Senden der Daten des Hinzugefügten Fahrzeugs an die Datenbank

------------------

Fahrt anlegen

-----------------

- Fahrt anbieten Button gedrückt --> Weiterleitung zu Fahrt Anbieten Seite
- Fahrtdetails eingeben (Startpunkt, Ziel, Datum & Uhrzeit, Fahrzeug)
- Mögliche Fahrtzusätze festlegen (Raucher, Tiere, Gepäck)
- Fahrt hinzugefügt --> senden der Daten an die Datenbank

----------------

Fahrt Suche

-----------------
- Mitfahrer gibt Daten in Fahrt Suche Seite an
- Darstellung der Route auf Karte
- Nach Button Klick Fahrt suchen Request gestellt
- Request von Mitfahrer (Json) (Lokal gespeichert)
- Vergleichen mit Fahrt in Datenbank (in Json formatiert)
- Filterung in Frontend nach bestem Angebot nach gewünschtem Kriterium
- Wenn bestätigt Request nach Datenbank gesendet
- Anfrage an Fahrer gesendet an Dashboard
- Fahrer beantwortet Anfrage --> Chat geöffnet
	--> falls abgelehnt --> Request verworfen
- Frontend anzeige von geplanten Fahrten von Nutzer