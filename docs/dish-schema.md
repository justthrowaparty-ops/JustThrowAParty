# Dish schema (v1)

One file per world under `data/dishes/<world>.json`: `{ world, version, dishes: [...] }`.

| field | type | notes |
|---|---|---|
| id | string | `<world>-NNN`, stable |
| world | string | italian, greek, disco, cafe, garden, wine, coquette |
| category | enum | starter, main, dessert, drink (in disco: bites / bigger bites / sweet / drinks) |
| name | string | shown to the host |
| kind | enum | dairy, meat, fish, pareve (kosher mixing rules) |
| diet | string[] | vegetarian, vegan, gluten_free |
| allergens | string[] | gluten, dairy, eggs, fish, nuts, sesame, soy, sulfites |
| workMin | int | active prep minutes |
| waitMin | int | passive minutes (marinate, chill, rise) |
| makeAhead | bool | can be prepared the day before |
| costPerGuestILS | number | one number, per guest; drives the budget tier |
| finishAtServing | bool | must be finished at serving time (affects the to-do order) |
| servingStyle | enum | finger, cup, bowl, glass, plate |
| ingredientsPerGuest | {name, qty, unit}[] | the shopping list = sum over chosen dishes x guests |
| blurb | string | one line |

Budget tiers (per guest, food and drink): Cozy 40-60, Comfortable 60-100, Go all out 100-160. The menu builder picks dishes so the sum of `costPerGuestILS` stays inside the chosen tier and respects diet and allergy needs.
