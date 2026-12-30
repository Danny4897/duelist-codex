"""Read-only Codex native-weight query. Uses the loaded game's own modules.
No override of weights, RNG, run, profiles, or files. Native memo caches may initialize.
"""
import math

MAX_CANDIDATES = 30000

def dispatch(name, value, save):
    if name != "native_weights" or not isinstance(value, dict):
        return {"error": "Unsupported Codex query"}
    try:
        # Imported from the running game, including its loaded content and weighting rules.
        import campaign
        import relic_affinity
        source = value.get("run")
        ids = value.get("candidateIds")
        if not isinstance(source, dict) or not isinstance(ids, list) or not 1 <= len(ids) <= MAX_CANDIDATES:
            raise ValueError("Invalid snapshot or candidate list")
        if source.get("history_mode") == "tag":
            raise ValueError("Solo runs only")
        if any(type(x) is not int or x not in campaign.BY_ID for x in ids) or len(set(ids)) != len(ids):
            raise ValueError("Candidate IDs must be unique loaded cards")
        pool, selected = source.get("pool"), source.get("selected")
        if not isinstance(pool, list) or len(pool) > MAX_CANDIDATES or not isinstance(selected, list):
            raise ValueError("Invalid owned pool or deck")
        if any(type(x) is not int or x not in campaign.BY_ID for x in pool):
            raise ValueError("Pool contains unknown card IDs")
        if len(set(selected)) != len(selected) or any(type(x) is not int or not 0 <= x < len(pool) for x in selected):
            raise ValueError("Selected deck indices must be unique and valid")
        # No writes or random draws; this dictionary is a detached, caller-provided snapshot.
        run = dict(source)
        cards = [campaign.BY_ID[cid] for cid in ids]
        weights = relic_affinity.card_multipliers(cards, run)
        related = relic_affinity.related_ids(relic_affinity.deck_cards(run))
        rows = []
        for card in cards:
            cid = card["id"]
            weight = weights[cid]
            if not math.isfinite(weight) or weight < 0:
                raise ValueError("Non-finite weight")
            rows.append({"id": cid, "weight": weight,
                         "related": relic_affinity.canonical_id(cid) in related,
                         "features": sorted(set(relic_affinity.card_weight_tags(card)))})
        # Categories are separate from single-card weights: only visible, explicitly requested keys.
        category_keys = value.get("categoryKeys", [])
        categories = []
        if isinstance(category_keys, list) and 0 < len(category_keys) <= 20 and all(isinstance(k, str) and 0 < len(k) <= 128 for k in category_keys) and len(set(category_keys)) == len(category_keys):
            try:
                import shop_rewards
                known = [key for key in category_keys if key in shop_rewards.LABELS]
                if len(known) != len(category_keys):
                    raise ValueError("Unknown category keys")
                category_weights = shop_rewards.category_weights(known, run)
                if all(math.isfinite(category_weights[key]) and category_weights[key] >= 0 for key in category_keys):
                    categories = [{"key": key, "weight": category_weights[key]} for key in category_keys]
            except (ImportError, KeyError, TypeError, ValueError, AttributeError):
                pass  # Older game / unavailable content: keep valid card evidence.
        relic_keys = value.get("relicKeys", [])
        relics = []
        if isinstance(relic_keys, list) and 0 < len(relic_keys) <= 20 and all(isinstance(k, str) and 0 < len(k) <= 128 for k in relic_keys) and len(set(relic_keys)) == len(relic_keys):
            try:
                from content import ART_INFO
                if any(key not in ART_INFO for key in relic_keys):
                    raise ValueError("Unknown relic keys")
                detail = relic_affinity.details(relic_keys, run)
                relics = [{"key": key, "relevant": bool(detail[key][0]), "matches": int(detail[key][1])} for key in relic_keys]
            except (ImportError, KeyError, TypeError, ValueError, AttributeError):
                pass
        # Current visible stock, not an offer reconstruction: the official
        # creator calculator calls the same offer_weights(base, boost) and
        # runs a separate themed/random/weighted-slot sampling step. Do not
        # invoke that sampler, inspect RNG, or infer an appearance percentage.
        relic_weights = []
        stock = run.get("relic_stock", [])
        if relic_keys and run.get("stage") == "shop" and type(run.get("gold")) is int and run["gold"] >= 0 and type(run.get("shop_general")) is bool and isinstance(run.get("bias", ""), str) and isinstance(stock, list) and 0 < len(stock) <= 20:
            try:
                import archetype_relics
                import shop_rewards
                from content import ARTIFACTS
                if any(not isinstance(item, dict) or item.get("key") not in relic_keys or item["key"] not in ARTIFACTS or type(item.get("price")) is not int or item["price"] < 1 or type(item.get("retained")) is not bool or type(item.get("guaranteed")) is not bool for item in stock):
                    raise ValueError("Invalid visible relic stock")
                prices = {item["key"]: item["price"] for item in stock}
                if len(prices) != len(stock):
                    raise ValueError("Duplicate relic stock")
                favored = {} if run["shop_general"] else shop_rewards.category_tiers(run.get("bias", ""))
                factors = archetype_relics.offer_weights(list(prices), run, favored, shop_rewards.CATEGORY_RELIC_BOOST, prices, shop=True)
                for item in stock:
                    base, boost = factors[item["key"]][:2]
                    weight = base * boost
                    if not all(math.isfinite(x) and x >= 0 for x in (base, boost, weight)):
                        raise ValueError("Non-finite relic factor")
                    relic_weights.append({"key": item["key"], "base": base, "boost": boost, "weight": weight,
                        "scope": "current-weighted-slot-factor", "retained": item["retained"], "guaranteed": item["guaranteed"]})
            except (ImportError, KeyError, TypeError, ValueError, AttributeError):
                relic_weights = []  # Older/native incompatible runtime: abstain.
        return {"schema": 1, "source": "native-relic-affinity", "scope": "caller-candidate-set", "categories": categories, "relics": relics, "relicWeights": relic_weights,
                "kind": "deck-weight-not-shop-probability", "rows": rows}
    except (ImportError, KeyError, TypeError, ValueError, AttributeError) as error:
        return {"error": str(error)}
