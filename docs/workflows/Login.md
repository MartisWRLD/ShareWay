- Nutzer gibt Daten in Frontend Form zum einloggen ein nachdem er auf Log in Button rechts oben auf der Main Page geklickt hat falls nicht eingeloggt (Username, Email, Phone, Password)

- Daten von Form werden in JSON formatiert und an das Backend geschickt. Daten werden im Backend von JSON in die Programmiersprache geparst mit der users table verglichen --> falls Login Informationen vorhanden dann Weiterleitung auf Main Page. Falls nicht dann Hilfslabel das auf nicht vorhandene Informationen in Datenbank hinweist.

Frontend JSON:

```
{
	 "users": {
	 "username":
	 "email":
	 "phone"
	 "password":
	 }
}
```


JSON Antwort von Backend:

```
{
	"token":
	"users": {
		"userId":
	}
}
```

Weiterleitung auf Dashboard