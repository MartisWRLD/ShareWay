- Wenn Dashboard mit gesendeten JSON von user geöffnet Darstellung von relevanten Daten
- Relevante Daten: rides, bookings, vehicles, ratings, messages
	- rides: rideId (ganzes ride objekt)
	- bookings: bookingId (ganzes booking objekt)
	- vehicles: vehiclesId(ganzes vehicle objekt)
	- ratings: ???
	- messages: bookingId (für alle Nachrichten zu booking)

## Dashboard:

- Die höchste Priorität haben bookings. Das erste Objekt in den angezeigten tables ist bookings. Es werden neue bookings zu einer Fahrt angezeigt samt aller Informationen zu diesem booking um es zu beantworten (akzeptieren, ablehnen). Zweite Priorität hat rides falls ein Nutzer diese hat. Zu sehen welche Fahrten man derzeit anbietet ist die zweit wichtigste Information. Es wird eine Liste aller angebotenen rides angezeigt mit allen relevanten Informationen und der Option diese zu bearbeiten. Es wird die VehicleId ebenfalls angzeigt mit der Option mehr über dieses zu erfahren. Die dritte Priorität sind die ratings. Der Fahrer sieht alle abgegebenen ratings von akzeptierten bookings. Er kann durch die ratings scrollen und sieht alle relevanten Informationen wie z.B. rideId, passengerId, driver_starts und driver_comments. Er bekommt auch die Möglichkeit den Mitfahrer darüber zu bewerten. Die letzte Priorität auf dem Dashboard sind die zum Profil hinzugefügten Fahrzeuge. Es werden alle bereits hinzugefügten Fahrzeuge mit allen relevanten Informationen angezeigt. Der Nutzer verwaltet seine Fahrzeuge kann diese einsehen und hat die Möglichkeit neue Fahrzeuge hinzuzufügen. 