from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_and_locations():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    st = client.get("/api/locations/states")
    assert st.status_code == 200
    states = st.json()["states"]
    assert len(states) == 36  # 28 States + 8 UTs

    dist = client.get("/api/locations/districts", params={"state_name": "Karnataka"})
    assert dist.status_code == 200
    assert len(dist.json()["districts"]) >= 25

    dist_pb = client.get("/api/locations/districts", params={"state_name": "Punjab"})
    assert dist_pb.status_code == 200
    assert len(dist_pb.json()["districts"]) >= 20


def test_soil_and_water_and_historical():
    soil = client.get("/api/soil", params={"state_name": "Maharashtra", "district_name": "Pune"})
    assert soil.status_code == 200
    sjson = soil.json()
    assert sjson["data_available"] is True
    assert len(sjson["nutrients"]) >= 6

    water = client.get("/api/water", params={"state_name": "Karnataka", "district_name": "Belagavi", "crop_name": "Sugarcane"})
    assert water.status_code == 200
    wjson = water.json()
    assert len(wjson["sources"]) == 5
    assert wjson["crop_water_demand_mm"] > 0

    hist = client.get("/api/crops/historical", params={"state_name": "Punjab", "crop_name": "Wheat"})
    assert hist.status_code == 200
    hjson = hist.json()
    assert hjson["data_available"] is True
    assert len(hjson["yearly_trends"]) > 5


def test_recommend_and_xai():
    rec = client.post(
        "/api/recommend",
        json={
            "state_name": "Madhya Pradesh",
            "district_name": "Indore",
            "season": "Kharif",
            "model_choice": "ensemble",
        },
    )
    assert rec.status_code == 200
    rjson = rec.json()
    assert len(rjson["recommendations"]) == 3
    for item in rjson["recommendations"]:
        assert 0 <= item["model_probability_pct"] <= 100
        assert 0 <= item["suitability_score_pct"] <= 100
        assert len(item["shap_contributions"]) == 8

    xai = client.get("/api/xai/summary")
    assert xai.status_code == 200
    xjson = xai.json()
    assert len(xjson["global_feature_importance"]) == 8
    assert xjson["models"]["random_forest"]["available"] is True
    assert xjson["models"]["xgboost"]["available"] is True


def test_overview_and_all_36_states_and_live_weather():
    st = client.get("/api/locations/states").json()["states"]
    state_names = {s["state_name"] for s in st}
    assert len(state_names) == 36
    assert "Ladakh" in state_names
    assert "Telangana" in state_names
    assert "Delhi" in state_names

    ov = client.get("/api/overview", params={"state_name": "Karnataka", "district_name": "Belagavi", "season": "Kharif"})
    assert ov.status_code == 200
    ojson = ov.json()
    assert len(ojson["recommendations"]) == 3
    assert ojson["soil_summary"]["data_available"] is True

    wx = client.get("/api/weather", params={"state_name": "Karnataka", "district_name": "Belagavi", "days": 90})
    assert wx.status_code == 200
    assert wx.json()["data_available"] is True
    assert len(wx.json()["daily"]) >= 60
