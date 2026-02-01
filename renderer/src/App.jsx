import React, { useEffect, useMemo, useState } from "react";

const emptyForm = () => ({
  id: null,
  name: "",
  phone: "",
  birthDate: "",
  gender: "",
  viewingPreference: "",
  memo: "",
  visitDate: new Date().toISOString().slice(0, 10),
  pdDistance: "",
  pdNear: "",
  monoPdR: "",
  monoPdL: "",
  ohHeightR: "",
  ohHeightL: "",
  vertexDistance: "",
  dominantEye: "",
  rxR_sph: "",
  rxR_cyl: "",
  rxR_axis: "",
  rxR_add: "",
  rxR_dev: "",
  rxL_sph: "",
  rxL_cyl: "",
  rxL_axis: "",
  rxL_add: "",
  rxL_dev: "",
  prevR_sph: "",
  prevR_cyl: "",
  prevR_axis: "",
  prevR_add: "",
  prevR_dev: "",
  prevL_sph: "",
  prevL_cyl: "",
  prevL_axis: "",
  prevL_add: "",
  prevL_dev: "",
  prevLensType: "",
  prevLensCompany: "",
  prevLensNotes: "",
  newLensType: "",
  newLensCompany: "",
  newLensNotes: "",
  recR_sph: "",
  recR_cyl: "",
  recR_axis: "",
  recR_add: "",
  recR_dev: "",
  recL_sph: "",
  recL_cyl: "",
  recL_axis: "",
  recL_add: "",
  recL_dev: "",
  glare: "",
  prism: "",
  accommodativeNearPoint: "",
  npcBreak: "",
  npcRecovery: "",
  pfv: "",
  nfv: "",
  acA: "",
  distanceHorizontal: "",
  nearHorizontal: "",
  coverTest: "",
  accommodativeAmplitudeR: "",
  accommodativeAmplitudeL: "",
  accFacilityMonoR: "",
  accFacilityMonoL: "",
  accFacilityBi: "",
  nra: "",
  pra: "",
  stereoTest: "",
  suppressionTest: "",
  vergenceFacility: "",
  fixationDisparity: "",
  pursuits: "",
  deviationType: "",
  specialNotes: ""
});

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const valueOrDefault = (value, fallback) => {
  if (value === "" || value === null || value === undefined) return fallback;
  return value;
};

const formatDiopter = (value) => {
  if (value === null || value === undefined) return "-";
  return Number(value).toFixed(2);
};

const formatAxis = (value) => {
  if (value === null || value === undefined) return "-";
  return `${Math.round(Number(value))}`;
};

const HLINE_MAX = 20;
const ADAPT_SPH_LIMIT = 0.75;
const ADAPT_CYL_LIMIT = 1.0;

const calcFullAge = (birthDate) => {
  if (!birthDate) return "";
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : 0;
};

const normalizePrismValue = (value) => {
  const trimmed = value.trim().replaceAll("프리즘", "Δ");
  if (!trimmed) return "";
  if (trimmed.includes("Δ")) return trimmed;
  return /[0-9]$/.test(trimmed) ? `${trimmed}Δ` : trimmed;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const toLinePercent = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return 50;
  const clamped = clamp(num, -HLINE_MAX, HLINE_MAX);
  return ((clamped + HLINE_MAX) / (HLINE_MAX * 2)) * 100;
};

const formatHorizontal = (value) => {
  const num = Number(value);
  if (Number.isNaN(num) || value === "") return "-";
  if (num === 0) return "0";
  const direction = num < 0 ? "BI" : "BO";
  return `${Math.abs(num)}Δ ${direction}`;
};

const toInputNumber = (value) => {
  if (value === null || value === undefined) return "";
  if (Number.isNaN(Number(value))) return "";
  return Number(value).toFixed(2);
};

const toAxisInput = (value) => {
  if (value === null || value === undefined || value === "") return "";
  if (Number.isNaN(Number(value))) return "";
  return `${Math.round(Number(value))}`;
};

const clampDelta = (current, previous, limit) => {
  if (current === null || current === undefined) return null;
  if (previous === null || previous === undefined) return current;
  const diff = Number(current) - Number(previous);
  if (Number.isNaN(diff)) return current;
  const clamped = clamp(diff, -limit, limit);
  return Number(previous) + clamped;
};

export default function App() {
  const [dbPath, setDbPath] = useState("");
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState("");
  const [view, setView] = useState("form");
  const [form, setForm] = useState(emptyForm());
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [deviationFilter, setDeviationFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const hasApi = typeof window !== "undefined" && window.api;

  const recommendedDefaults = useMemo(() => {
    const recR_sph = clampDelta(toNumber(form.rxR_sph), toNumber(form.prevR_sph), ADAPT_SPH_LIMIT);
    const recR_cyl = clampDelta(toNumber(form.rxR_cyl), toNumber(form.prevR_cyl), ADAPT_CYL_LIMIT);
    const recL_sph = clampDelta(toNumber(form.rxL_sph), toNumber(form.prevL_sph), ADAPT_SPH_LIMIT);
    const recL_cyl = clampDelta(toNumber(form.rxL_cyl), toNumber(form.prevL_cyl), ADAPT_CYL_LIMIT);
    return {
      recR_sph: toInputNumber(recR_sph),
      recR_cyl: toInputNumber(recR_cyl),
      recR_axis: toAxisInput(form.rxR_axis),
      recR_add: toInputNumber(toNumber(form.rxR_add)),
      recL_sph: toInputNumber(recL_sph),
      recL_cyl: toInputNumber(recL_cyl),
      recL_axis: toAxisInput(form.rxL_axis),
      recL_add: toInputNumber(toNumber(form.rxL_add))
    };
  }, [
    form.rxR_sph,
    form.rxR_cyl,
    form.rxR_axis,
    form.rxR_add,
    form.rxL_sph,
    form.rxL_cyl,
    form.rxL_axis,
    form.rxL_add,
    form.prevR_sph,
    form.prevR_cyl,
    form.prevL_sph,
    form.prevL_cyl
  ]);

  useEffect(() => {
    const initDb = async () => {
      if (!hasApi) return;
      const cached = window.localStorage.getItem("optivision-db-path") || "";
      const current = await window.api.getDbPath();
      const targetPath = current || cached;
      if (targetPath) {
        try {
          const readyPath = await window.api.setDbPath(targetPath);
          setDbPath(readyPath || targetPath);
          setDbReady(true);
          return;
        } catch (error) {
          window.localStorage.removeItem("optivision-db-path");
          setDbPath("");
          const message = error?.message || "unknown";
          setDbError(`DB를 열 수 없습니다: ${message}`);
          setDbReady(false);
        }
      }
      const fallbackPath = await window.api.getDefaultDbPath?.();
      if (!fallbackPath) return;
      try {
        const readyPath = await window.api.setDbPath(fallbackPath);
        setDbPath(readyPath || fallbackPath);
        setDbReady(true);
        setDbError("");
      } catch (error) {
        const message = error?.message || "unknown";
        setDbError(`DB를 열 수 없습니다: ${message}`);
        setDbReady(false);
      }
    };
    initDb();
  }, [hasApi]);

  useEffect(() => {
    if (!hasApi) {
      setDbError("API 연결 없음: preload가 로드되지 않았습니다.");
    }
  }, [hasApi]);

  useEffect(() => {
    if (!dbReady || view !== "list") return;
    const load = async () => {
      const rows = await window.api.listRecords(search.trim());
      const filtered = (rows || []).filter((record) => {
        if (!deviationFilter) return true;
        const type = record?.payload?.special?.deviationType || "";
        return type === deviationFilter;
      });
      setRecords(filtered);
    };
    load();
  }, [dbReady, view, search, deviationFilter]);

  const handleField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handlePrismField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handlePrismBlur = (key) => () => {
    setForm((prev) => {
      const normalized = normalizePrismValue(prev[key] || "");
      return { ...prev, [key]: normalized };
    });
  };

  const handleCopyRecommendation = () => {
    setForm((prev) => ({
      ...prev,
      ...recommendedDefaults
    }));
  };

  const buildRecord = () => {
    return {
      id: form.id || crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      patient: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        birthDate: form.birthDate,
        gender: form.gender,
        viewingPreference: form.viewingPreference,
        visitDate: form.visitDate,
        memo: form.memo.trim()
      },
      basic: {
        pdDistance: toNumber(form.pdDistance),
        pdNear: toNumber(form.pdNear),
        monoPdRight: toNumber(form.monoPdR),
        monoPdLeft: toNumber(form.monoPdL),
        ohHeightRight: toNumber(form.ohHeightR),
        ohHeightLeft: toNumber(form.ohHeightL),
        vertexDistance: toNumber(form.vertexDistance),
        dominantEye: form.dominantEye
      },
      prescription: {
        right: {
          sph: toNumber(form.rxR_sph),
          cyl: toNumber(form.rxR_cyl),
          axis: toNumber(form.rxR_axis),
          add: toNumber(form.rxR_add),
          deviation: form.rxR_dev.trim()
        },
        left: {
          sph: toNumber(form.rxL_sph),
          cyl: toNumber(form.rxL_cyl),
          axis: toNumber(form.rxL_axis),
          add: toNumber(form.rxL_add),
          deviation: form.rxL_dev.trim()
        }
      },
      existing: {
        right: {
          sph: toNumber(form.prevR_sph),
          cyl: toNumber(form.prevR_cyl),
          axis: toNumber(form.prevR_axis),
          add: toNumber(form.prevR_add),
          deviation: form.prevR_dev.trim()
        },
        left: {
          sph: toNumber(form.prevL_sph),
          cyl: toNumber(form.prevL_cyl),
          axis: toNumber(form.prevL_axis),
          add: toNumber(form.prevL_add),
          deviation: form.prevL_dev.trim()
        }
      },
      lens: {
        previous: {
          type: form.prevLensType,
          company: form.prevLensCompany.trim(),
          notes: form.prevLensNotes.trim()
        },
        current: {
          type: form.newLensType,
          company: form.newLensCompany.trim(),
          notes: form.newLensNotes.trim()
        }
      },
      recommended: {
        right: {
          sph: toNumber(valueOrDefault(form.recR_sph, form.rxR_sph)),
          cyl: toNumber(valueOrDefault(form.recR_cyl, form.rxR_cyl)),
          axis: toNumber(valueOrDefault(form.recR_axis, form.rxR_axis)),
          add: toNumber(valueOrDefault(form.recR_add, form.rxR_add)),
          deviation: form.recR_dev.trim()
        },
        left: {
          sph: toNumber(valueOrDefault(form.recL_sph, form.rxL_sph)),
          cyl: toNumber(valueOrDefault(form.recL_cyl, form.rxL_cyl)),
          axis: toNumber(valueOrDefault(form.recL_axis, form.rxL_axis)),
          add: toNumber(valueOrDefault(form.recL_add, form.rxL_add)),
          deviation: form.recL_dev.trim()
        }
      },
      special: {
        glare: form.glare.trim(),
        deviationType: form.deviationType,
        prism: form.prism.trim(),
        accommodativeNearPoint: form.accommodativeNearPoint.trim(),
        npcBreak: form.npcBreak.trim(),
        npcRecovery: form.npcRecovery.trim(),
        pfv: form.pfv.trim(),
        nfv: form.nfv.trim(),
        acA: form.acA.trim(),
        distanceHorizontal: form.distanceHorizontal.trim(),
        nearHorizontal: form.nearHorizontal.trim(),
        coverTest: form.coverTest.trim(),
        accommodativeAmplitudeRight: form.accommodativeAmplitudeR.trim(),
        accommodativeAmplitudeLeft: form.accommodativeAmplitudeL.trim(),
        accommodativeFacilityMonoRight: form.accFacilityMonoR.trim(),
        accommodativeFacilityMonoLeft: form.accFacilityMonoL.trim(),
        accommodativeFacilityBi: form.accFacilityBi.trim(),
        nra: form.nra.trim(),
        pra: form.pra.trim(),
        stereoTest: form.stereoTest.trim(),
        suppressionTest: form.suppressionTest.trim(),
        vergenceFacility: form.vergenceFacility.trim(),
        fixationDisparity: form.fixationDisparity.trim(),
        pursuits: form.pursuits.trim(),
        notes: form.specialNotes.trim()
      }
    };
  };

  const handleSave = async () => {
    if (!dbReady) return;
    if (!form.name.trim()) {
      setDbError("고객 이름을 입력해주세요.");
      return;
    }
    setDbError("");
    setSaving(true);
    try {
      const record = buildRecord();
      await window.api.saveRecord(record);
      setForm(emptyForm());
      setView("list");
    } catch (error) {
      setDbError("기록 저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!dbReady) return;
    await window.api.deleteRecord(id);
    const rows = await window.api.listRecords(search.trim());
    setRecords(rows || []);
    setSelected(null);
  };

  const handleSelectRecord = (record) => {
    setSelected(record);
  };

  const handleDbPick = async () => {
    const path = await window.api.selectDbPath();
    if (path) {
      window.localStorage.setItem("optivision-db-path", path);
      setDbPath(path);
      setDbReady(true);
      setDbError("");
    }
  };

  const handleDbApply = async () => {
    if (!dbPath.trim()) return;
    try {
      const readyPath = await window.api.setDbPath(dbPath.trim());
      window.localStorage.setItem("optivision-db-path", readyPath || dbPath.trim());
      setDbReady(true);
      setDbError("");
    } catch (error) {
      setDbError("DB 경로를 열 수 없습니다. 다시 확인해주세요.");
    }
  };


  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>OptiVision</h1>
          <p>검안 처방 관리 시스템</p>
        </div>
        <div className="app__tabs">
          <button
            className={view === "form" ? "active" : ""}
            onClick={() => setView("form")}
          >
            신규 기록
          </button>
          <button
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            기록 검색
          </button>
        </div>
      </header>

      {!dbReady && (
        <div className="modal">
          <div className="modal__card">
            <h2>SQLite DB 경로 설정</h2>
            <p>로컬 DB 파일 경로를 입력하거나 파일을 선택해주세요.</p>
            <input
              type="text"
              value={dbPath}
              onChange={(event) => setDbPath(event.target.value)}
              placeholder="예: C:\\data\\optivision.sqlite"
            />
            <div className="modal__actions">
              <button onClick={handleDbPick}>파일 선택</button>
              <button onClick={handleDbApply} className="primary">
                적용
              </button>
            </div>
            <p className="muted">API 연결: {hasApi ? "OK" : "없음"}</p>
            {dbError && <p className="error">{dbError}</p>}
          </div>
        </div>
      )}

      <main className="app__main">
        {dbError && <div className="banner error">{dbError}</div>}
        {dbReady && (
          <div className="banner">
            <span>DB 경로:</span>
            <strong>{dbPath || "(미설정)"}</strong>
          </div>
        )}

        {view === "form" ? (
          <div className="grid">
            <section className="card">
              <h3>고객 기본 정보</h3>
              <div className="field">
                <label>이름</label>
                <input value={form.name} onChange={handleField("name")} />
              </div>
              <div className="field">
                <label>연락처</label>
                <input value={form.phone} onChange={handleField("phone")} />
              </div>
              <div className="field">
                <label>생년월일</label>
                <div className="inline">
                  <input type="date" value={form.birthDate} onChange={handleField("birthDate")} />
                  <span className="muted">
                    {form.birthDate ? `만 ${calcFullAge(form.birthDate)}세` : ""}
                  </span>
                </div>
              </div>
              <div className="field">
                <label>성별</label>
                <select value={form.gender} onChange={handleField("gender")}> 
                  <option value="">선택</option>
                  <option value="M">남</option>
                  <option value="F">여</option>
                  <option value="X">기타</option>
                </select>
              </div>
              <div className="field">
                <label>평소 주시거리</label>
                <select value={form.viewingPreference} onChange={handleField("viewingPreference")}>
                  <option value="">선택</option>
                  <option value="원용 우선">원용 우선</option>
                  <option value="중간거리 우선">중간거리 우선</option>
                  <option value="근용 우선">근용 우선</option>
                </select>
              </div>
              <div className="field">
                <label>메모</label>
                <textarea value={form.memo} onChange={handleField("memo")} />
              </div>
              <div className="field">
                <label>작성 날짜</label>
                <input type="date" value={form.visitDate} onChange={handleField("visitDate")} />
              </div>
            </section>

            <section className="card">
              <h3>기본 측정 정보</h3>
              <div className="field">
                <label>PD (원거리, mm)</label>
                <input type="number" step="0.1" value={form.pdDistance} onChange={handleField("pdDistance")} />
              </div>
              <div className="field">
                <label>PD (근거리, mm)</label>
                <input type="number" step="0.1" value={form.pdNear} onChange={handleField("pdNear")} />
              </div>
              <div className="dual">
                <div>
                  <div className="field">
                    <label>단안 PD R (mm)</label>
                    <input type="number" step="0.1" value={form.monoPdR} onChange={handleField("monoPdR")} />
                  </div>
                </div>
                <div>
                  <div className="field">
                    <label>단안 PD L (mm)</label>
                    <input type="number" step="0.1" value={form.monoPdL} onChange={handleField("monoPdL")} />
                  </div>
                </div>
              </div>
              <div className="dual">
                <div>
                  <div className="field">
                    <label>OH 높이 R (mm)</label>
                    <input type="number" step="0.1" value={form.ohHeightR} onChange={handleField("ohHeightR")} />
                  </div>
                </div>
                <div>
                  <div className="field">
                    <label>OH 높이 L (mm)</label>
                    <input type="number" step="0.1" value={form.ohHeightL} onChange={handleField("ohHeightL")} />
                  </div>
                </div>
              </div>
              <div className="field">
                <label>Vertex Distance (mm)</label>
                <input type="number" step="0.1" value={form.vertexDistance} onChange={handleField("vertexDistance")} />
              </div>
              <div className="field">
                <label>우세안</label>
                <select value={form.dominantEye} onChange={handleField("dominantEye")}>
                  <option value="">선택</option>
                  <option value="좌">좌</option>
                  <option value="우">우</option>
                </select>
              </div>
            </section>

            <section className="card">
              <h3>기존 사용 도수</h3>
              <div className="dual">
                <div>
                  <h4>오른눈 (R)</h4>
                  <div className="field">
                    <label>SPH</label>
                    <input type="number" step="0.25" value={form.prevR_sph} onChange={handleField("prevR_sph")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>CYL</label>
                    <input type="number" step="0.25" value={form.prevR_cyl} onChange={handleField("prevR_cyl")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>AXIS</label>
                    <input type="number" step="1" value={form.prevR_axis} onChange={handleField("prevR_axis")} />
                  </div>
                  <div className="field">
                    <label>ADD</label>
                    <input type="number" step="0.25" value={form.prevR_add} onChange={handleField("prevR_add")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>편위량</label>
                    <input
                      value={form.prevR_dev}
                      onChange={handlePrismField("prevR_dev")}
                      onBlur={handlePrismBlur("prevR_dev")}
                      placeholder="예: 2Δ BO"
                    />
                  </div>
                </div>
                <div>
                  <h4>왼눈 (L)</h4>
                  <div className="field">
                    <label>SPH</label>
                    <input type="number" step="0.25" value={form.prevL_sph} onChange={handleField("prevL_sph")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>CYL</label>
                    <input type="number" step="0.25" value={form.prevL_cyl} onChange={handleField("prevL_cyl")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>AXIS</label>
                    <input type="number" step="1" value={form.prevL_axis} onChange={handleField("prevL_axis")} />
                  </div>
                  <div className="field">
                    <label>ADD</label>
                    <input type="number" step="0.25" value={form.prevL_add} onChange={handleField("prevL_add")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>편위량</label>
                    <input
                      value={form.prevL_dev}
                      onChange={handlePrismField("prevL_dev")}
                      onBlur={handlePrismBlur("prevL_dev")}
                      placeholder="예: 2Δ BO"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="card">
              <h3>현재 처방값</h3>
              <div className="dual">
                <div>
                  <h4>오른눈 (R)</h4>
                  <div className="field">
                    <label>SPH</label>
                    <input type="number" step="0.25" value={form.rxR_sph} onChange={handleField("rxR_sph")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>CYL</label>
                    <input type="number" step="0.25" value={form.rxR_cyl} onChange={handleField("rxR_cyl")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>AXIS</label>
                    <input type="number" step="1" value={form.rxR_axis} onChange={handleField("rxR_axis")} />
                  </div>
                  <div className="field">
                    <label>ADD</label>
                    <input type="number" step="0.25" value={form.rxR_add} onChange={handleField("rxR_add")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>편위량</label>
                    <input
                      value={form.rxR_dev}
                      onChange={handlePrismField("rxR_dev")}
                      onBlur={handlePrismBlur("rxR_dev")}
                      placeholder="예: 2Δ BO"
                    />
                  </div>
                </div>
                <div>
                  <h4>왼눈 (L)</h4>
                  <div className="field">
                    <label>SPH</label>
                    <input type="number" step="0.25" value={form.rxL_sph} onChange={handleField("rxL_sph")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>CYL</label>
                    <input type="number" step="0.25" value={form.rxL_cyl} onChange={handleField("rxL_cyl")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>AXIS</label>
                    <input type="number" step="1" value={form.rxL_axis} onChange={handleField("rxL_axis")} />
                  </div>
                  <div className="field">
                    <label>ADD</label>
                    <input type="number" step="0.25" value={form.rxL_add} onChange={handleField("rxL_add")} placeholder="0.00 가능" />
                  </div>
                  <div className="field">
                    <label>편위량</label>
                    <input
                      value={form.rxL_dev}
                      onChange={handlePrismField("rxL_dev")}
                      onBlur={handlePrismBlur("rxL_dev")}
                      placeholder="예: 2Δ BO"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="card">
              <h3>렌즈 정보</h3>
              <div className="field">
                <label>이전 렌즈 종류</label>
                <select value={form.prevLensType} onChange={handleField("prevLensType")}>
                  <option value="">선택</option>
                  <option value="단초점">단초점</option>
                  <option value="누진">누진</option>
                  <option value="이중초점">이중초점</option>
                </select>
              </div>
              <div className="field">
                <label>이전 렌즈 회사</label>
                <input value={form.prevLensCompany} onChange={handleField("prevLensCompany")} placeholder="예: 자이스, 호야, 니콘, 국산 렌즈" />
              </div>
              <div className="field">
                <label>이전 렌즈 특이사항</label>
                <textarea value={form.prevLensNotes} onChange={handleField("prevLensNotes")} />
              </div>
              <div className="field">
                <label>현재 렌즈 종류</label>
                <select value={form.newLensType} onChange={handleField("newLensType")}>
                  <option value="">선택</option>
                  <option value="단초점">단초점</option>
                  <option value="누진">누진</option>
                  <option value="이중초점">이중초점</option>
                </select>
              </div>
              <div className="field">
                <label>현재 렌즈 회사</label>
                <input value={form.newLensCompany} onChange={handleField("newLensCompany")} placeholder="예: 자이스, 호야, 니콘, 국산 렌즈" />
              </div>
              <div className="field">
                <label>현재 렌즈 특이사항</label>
                <textarea value={form.newLensNotes} onChange={handleField("newLensNotes")} />
              </div>
            </section>

            <section className="card">
              <h3>양안시 검사 1</h3>
              <div className="field">
                <label>사위검사결과 (가림검사)</label>
                <input value={form.coverTest} onChange={handlePrismField("coverTest")} onBlur={handlePrismBlur("coverTest")} placeholder="예: exo 4Δ" />
              </div>
              <div className="field">
                <label>원거리 수평사위 검사</label>
                <div className="hline">
                  <span className="hline__label">BI</span>
                  <div className="hline__track">
                    <div className="hline__center" />
                    <span className="hline__zero">0</span>
                    <div className="hline__marker" style={{ left: `${toLinePercent(form.distanceHorizontal)}%` }} />
                  </div>
                  <span className="hline__label">BO</span>
                </div>
                <div className="hline__inputs">
                  <input
                    type="range"
                    min={-HLINE_MAX}
                    max={HLINE_MAX}
                    step="1"
                    value={Number(form.distanceHorizontal || 0)}
                    onChange={(event) => setForm((prev) => ({ ...prev, distanceHorizontal: event.target.value }))}
                  />
                  <input type="number" step="1" value={form.distanceHorizontal} onChange={handleField("distanceHorizontal")} />
                  <span className="muted">{formatHorizontal(form.distanceHorizontal)}</span>
                </div>
              </div>
              <div className="field">
                <label>근거리 수평사위 검사</label>
                <div className="hline">
                  <span className="hline__label">BI</span>
                  <div className="hline__track">
                    <div className="hline__center" />
                    <span className="hline__zero">0</span>
                    <div className="hline__marker" style={{ left: `${toLinePercent(form.nearHorizontal)}%` }} />
                  </div>
                  <span className="hline__label">BO</span>
                </div>
                <div className="hline__inputs">
                  <input
                    type="range"
                    min={-HLINE_MAX}
                    max={HLINE_MAX}
                    step="1"
                    value={Number(form.nearHorizontal || 0)}
                    onChange={(event) => setForm((prev) => ({ ...prev, nearHorizontal: event.target.value }))}
                  />
                  <input type="number" step="1" value={form.nearHorizontal} onChange={handleField("nearHorizontal")} />
                  <span className="muted">{formatHorizontal(form.nearHorizontal)}</span>
                </div>
              </div>
              <div className="field">
                <label>단안 최대조절력 검사</label>
                <div className="dual">
                  <div className="field">
                    <label>우안</label>
                    <input value={form.accommodativeAmplitudeR} onChange={handleField("accommodativeAmplitudeR")} placeholder="예: 10D" />
                  </div>
                  <div className="field">
                    <label>좌안</label>
                    <input value={form.accommodativeAmplitudeL} onChange={handleField("accommodativeAmplitudeL")} placeholder="예: 10D" />
                  </div>
                </div>
              </div>
              <div className="field">
                <label>폭주근점검사 (NPC)</label>
                <div className="dual">
                  <div className="field">
                    <label>분리점</label>
                    <input value={form.npcBreak} onChange={handleField("npcBreak")} placeholder="예: 8cm" />
                  </div>
                  <div className="field">
                    <label>회복점</label>
                    <input value={form.npcRecovery} onChange={handleField("npcRecovery")} placeholder="예: 10cm" />
                  </div>
                </div>
              </div>
              <div className="field">
                <label>양성융합버전스 (PFV / BO 프리즘)</label>
                <input value={form.pfv} onChange={handlePrismField("pfv")} onBlur={handlePrismBlur("pfv")} placeholder="예: 12Δ BO" />
              </div>
              <div className="field">
                <label>음성융합버전스 (NFV / BI 프리즘)</label>
                <input value={form.nfv} onChange={handlePrismField("nfv")} onBlur={handlePrismBlur("nfv")} placeholder="예: 6Δ BI" />
              </div>
            </section>

            <section className="card">
              <h3>양안시 검사 2</h3>
              <div className="field">
                <label>조절용이성 검사 (단안)</label>
                <div className="dual">
                  <div className="field">
                    <label>우안</label>
                    <input value={form.accFacilityMonoR} onChange={handleField("accFacilityMonoR")} placeholder="예: 10 cpm" />
                  </div>
                  <div className="field">
                    <label>좌안</label>
                    <input value={form.accFacilityMonoL} onChange={handleField("accFacilityMonoL")} placeholder="예: 10 cpm" />
                  </div>
                </div>
              </div>
              <div className="field">
                <label>조절용이성 검사 (양안)</label>
                <input value={form.accFacilityBi} onChange={handleField("accFacilityBi")} placeholder="예: 8 cpm" />
              </div>
              <div className="field">
                <label>AC/A 비</label>
                <input value={form.acA} onChange={handleField("acA")} placeholder="예: 4:1" />
              </div>
              <div className="field">
                <label>양성상대조절력 검사 (NRA)</label>
                <input value={form.nra} onChange={handleField("nra")} placeholder="예: +2.00" />
              </div>
              <div className="field">
                <label>음성상대조절력 검사 (PRA)</label>
                <input value={form.pra} onChange={handleField("pra")} placeholder="예: -2.50" />
              </div>
              <div className="field">
                <label>입체시 검사</label>
                <input value={form.stereoTest} onChange={handleField("stereoTest")} placeholder="예: 60 arcsec" />
              </div>
              <div className="field">
                <label>억제 검사</label>
                <input value={form.suppressionTest} onChange={handleField("suppressionTest")} placeholder="예: 정상/억제" />
              </div>
              <div className="field">
                <label>버전스 용이성 검사</label>
                <input value={form.vergenceFacility} onChange={handleField("vergenceFacility")} placeholder="예: 12 cpm" />
              </div>
              <div className="field">
                <label>주시시차 검사</label>
                <input
                  value={form.fixationDisparity}
                  onChange={handlePrismField("fixationDisparity")}
                  onBlur={handlePrismBlur("fixationDisparity")}
                  placeholder="예: 2Δ BI"
                />
              </div>
              <div className="field">
                <label>추적운동성 평가</label>
                <input value={form.pursuits} onChange={handleField("pursuits")} placeholder="예: 정상" />
              </div>
              <div className="field">
                <label>Prism 양</label>
                <input
                  value={form.prism}
                  onChange={handlePrismField("prism")}
                  onBlur={handlePrismBlur("prism")}
                  placeholder="예: 2Δ BO"
                />
              </div>
              <div className="field">
                <label>조절 근점 (NPA)</label>
                <input value={form.accommodativeNearPoint} onChange={handleField("accommodativeNearPoint")} placeholder="예: 12cm" />
              </div>
              <div className="field">
                <label>추가 메모</label>
                <textarea value={form.specialNotes} onChange={handleField("specialNotes")} />
              </div>
            </section>

            <section className="card">
              <h3>추천 처방값</h3>
              <p className="muted">기본값은 현재 처방값을 그대로 복사합니다. 필요 시 수정해주세요.</p>
              <button className="ghost" onClick={handleCopyRecommendation}>현재 처방값 복사</button>
              <div className="dual">
                <div>
                  <h4>오른눈 (R)</h4>
                  <div className="field">
                    <label>SPH</label>
                    <input type="number" step="0.25" value={form.recR_sph} onChange={handleField("recR_sph")} />
                  </div>
                  <div className="field">
                    <label>CYL</label>
                    <input type="number" step="0.25" value={form.recR_cyl} onChange={handleField("recR_cyl")} />
                  </div>
                  <div className="field">
                    <label>AXIS</label>
                    <input type="number" step="1" value={form.recR_axis} onChange={handleField("recR_axis")} />
                  </div>
                  <div className="field">
                    <label>ADD</label>
                    <input type="number" step="0.25" value={form.recR_add} onChange={handleField("recR_add")} />
                  </div>
                  <div className="field">
                    <label>편위량</label>
                    <input
                      value={form.recR_dev}
                      onChange={handlePrismField("recR_dev")}
                      onBlur={handlePrismBlur("recR_dev")}
                      placeholder="예: 2Δ BO"
                    />
                  </div>
                </div>
                <div>
                  <h4>왼눈 (L)</h4>
                  <div className="field">
                    <label>SPH</label>
                    <input type="number" step="0.25" value={form.recL_sph} onChange={handleField("recL_sph")} />
                  </div>
                  <div className="field">
                    <label>CYL</label>
                    <input type="number" step="0.25" value={form.recL_cyl} onChange={handleField("recL_cyl")} />
                  </div>
                  <div className="field">
                    <label>AXIS</label>
                    <input type="number" step="1" value={form.recL_axis} onChange={handleField("recL_axis")} />
                  </div>
                  <div className="field">
                    <label>ADD</label>
                    <input type="number" step="0.25" value={form.recL_add} onChange={handleField("recL_add")} />
                  </div>
                  <div className="field">
                    <label>편위량</label>
                    <input
                      value={form.recL_dev}
                      onChange={handlePrismField("recL_dev")}
                      onBlur={handlePrismBlur("recL_dev")}
                      placeholder="예: 2Δ BO"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="card">
              <h3>저장</h3>
              <button className="primary" onClick={handleSave} disabled={saving}>
                {saving ? "저장 중..." : "기록 저장"}
              </button>
            </section>
          </div>
        ) : (
          <div className="list">
            <div className="list__header">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="이름으로 검색"
              />
              <select
                value={deviationFilter}
                onChange={(event) => setDeviationFilter(event.target.value)}
              >
                <option value="">편위 분류 전체</option>
                <option value="정위">정위</option>
                <option value="외사위">외사위</option>
                <option value="내사위">내사위</option>
                <option value="상사위">상사위</option>
                <option value="하사위">하사위</option>
                <option value="외사시">외사시</option>
                <option value="내사시">내사시</option>
                <option value="좌안상사시">좌안상사시</option>
                <option value="우안상사시">우안상사시</option>
                <option value="좌안하사시">좌안하사시</option>
                <option value="우안하사시">우안하사시</option>
                <option value="기타">기타</option>
              </select>
              <button className="ghost" onClick={() => setSearch("")}>초기화</button>
              <button
                className="ghost"
                onClick={() => {
                  setSearch("");
                  setDeviationFilter("");
                }}
              >
                전체
              </button>
            </div>

            <div className="list__grid">
              {records.map((record) => (
                <div key={record.id} className="record-card">
                  <div>
                    <h4>{record.name}</h4>
                    <p>{new Date(record.createdAt).toLocaleString("ko-KR")}</p>
                    <p className="muted">
                      편위: {record.payload?.special?.deviationType || "-"}
                    </p>
                  </div>
                  <div className="record-card__actions">
                    <button onClick={() => handleSelectRecord(record)}>보기</button>
                    <button className="danger" onClick={() => handleDelete(record.id)}>삭제</button>
                  </div>
                </div>
              ))}
              {records.length === 0 && <p className="muted">검색 결과가 없습니다.</p>}
            </div>
          </div>
        )}
      </main>

      {selected && (
        <div className="modal">
          <div className="modal__card wide">
            <div className="modal__header">
              <h2>{selected.name}</h2>
              <button className="ghost" onClick={() => setSelected(null)}>닫기</button>
            </div>
            <div className="detail-grid">
              <div>
                <h4>기본 정보</h4>
                <p>연락처: {selected.payload.patient.phone || "-"}</p>
                <p>생년월일: {selected.payload.patient.birthDate || "-"}</p>
                <p>성별: {selected.payload.patient.gender || "-"}</p>
                <p>평소 주시거리: {selected.payload.patient.viewingPreference || "-"}</p>
                <p>메모: {selected.payload.patient.memo || "-"}</p>
              </div>
              <div>
                <h4>측정 정보</h4>
                <p>PD (원거리): {selected.payload.basic.pdDistance ?? "-"} mm</p>
                <p>PD (근거리): {selected.payload.basic.pdNear ?? "-"} mm</p>
                <p>단안 PD R: {selected.payload.basic.monoPdRight ?? "-"} mm</p>
                <p>단안 PD L: {selected.payload.basic.monoPdLeft ?? "-"} mm</p>
                <p>OH 높이 R: {selected.payload.basic.ohHeightRight ?? "-"} mm</p>
                <p>OH 높이 L: {selected.payload.basic.ohHeightLeft ?? "-"} mm</p>
                <p>Vertex Distance: {selected.payload.basic.vertexDistance ?? "-"} mm</p>
                <p>우세안: {selected.payload.basic.dominantEye || "-"}</p>
              </div>
              <div>
                <h4>현재 처방값</h4>
                <p>R: SPH {formatDiopter(selected.payload.prescription.right.sph)}, CYL {formatDiopter(selected.payload.prescription.right.cyl)}, AXIS {formatAxis(selected.payload.prescription.right.axis)}, ADD {formatDiopter(selected.payload.prescription.right.add)}, 편위량 {selected.payload.prescription.right.deviation || "-"}</p>
                <p>L: SPH {formatDiopter(selected.payload.prescription.left.sph)}, CYL {formatDiopter(selected.payload.prescription.left.cyl)}, AXIS {formatAxis(selected.payload.prescription.left.axis)}, ADD {formatDiopter(selected.payload.prescription.left.add)}, 편위량 {selected.payload.prescription.left.deviation || "-"}</p>
              </div>
              <div>
                <h4>기존 사용 도수</h4>
                <p>R: SPH {formatDiopter(selected.payload.existing?.right?.sph)}, CYL {formatDiopter(selected.payload.existing?.right?.cyl)}, AXIS {formatAxis(selected.payload.existing?.right?.axis)}, ADD {formatDiopter(selected.payload.existing?.right?.add)}, 편위량 {selected.payload.existing?.right?.deviation || "-"}</p>
                <p>L: SPH {formatDiopter(selected.payload.existing?.left?.sph)}, CYL {formatDiopter(selected.payload.existing?.left?.cyl)}, AXIS {formatAxis(selected.payload.existing?.left?.axis)}, ADD {formatDiopter(selected.payload.existing?.left?.add)}, 편위량 {selected.payload.existing?.left?.deviation || "-"}</p>
              </div>
              <div>
                <h4>렌즈 정보</h4>
                <p>이전 종류: {selected.payload.lens?.previous?.type || "-"}</p>
                <p>이전 회사: {selected.payload.lens?.previous?.company || "-"}</p>
                <p>이전 특이사항: {selected.payload.lens?.previous?.notes || "-"}</p>
                <p>현재 종류: {selected.payload.lens?.current?.type || "-"}</p>
                <p>현재 회사: {selected.payload.lens?.current?.company || "-"}</p>
                <p>현재 특이사항: {selected.payload.lens?.current?.notes || "-"}</p>
              </div>
              <div>
                <h4>추천 처방값</h4>
                <p>R: SPH {formatDiopter(selected.payload.recommended.right.sph)}, CYL {formatDiopter(selected.payload.recommended.right.cyl)}, AXIS {formatAxis(selected.payload.recommended.right.axis)}, ADD {formatDiopter(selected.payload.recommended.right.add)}, 편위량 {selected.payload.recommended.right.deviation || "-"}</p>
                <p>L: SPH {formatDiopter(selected.payload.recommended.left.sph)}, CYL {formatDiopter(selected.payload.recommended.left.cyl)}, AXIS {formatAxis(selected.payload.recommended.left.axis)}, ADD {formatDiopter(selected.payload.recommended.left.add)}, 편위량 {selected.payload.recommended.left.deviation || "-"}</p>
              </div>
              <div>
                <h4>특이사항</h4>
                <p>빛 번짐: {selected.payload.special.glare || "-"}</p>
                <p>편위 분류: {selected.payload.special.deviationType || "-"}</p>
                <p>커버 테스트: {selected.payload.special.coverTest || "-"}</p>
                <p>원거리 수평사위: {formatHorizontal(selected.payload.special.distanceHorizontal)}</p>
                <p>근거리 수평사위: {formatHorizontal(selected.payload.special.nearHorizontal)}</p>
                <p>단안 최대조절력 R: {selected.payload.special.accommodativeAmplitudeRight || "-"}</p>
                <p>단안 최대조절력 L: {selected.payload.special.accommodativeAmplitudeLeft || "-"}</p>
                <p>NPC 분리점: {selected.payload.special.npcBreak || "-"}</p>
                <p>NPC 회복점: {selected.payload.special.npcRecovery || "-"}</p>
                <p>PFV (BO 프리즘): {selected.payload.special.pfv || "-"}</p>
                <p>NFV (BI 프리즘): {selected.payload.special.nfv || "-"}</p>
                <p>조절용이성 단안 R: {selected.payload.special.accommodativeFacilityMonoRight || "-"}</p>
                <p>조절용이성 단안 L: {selected.payload.special.accommodativeFacilityMonoLeft || "-"}</p>
                <p>조절용이성 (양안): {selected.payload.special.accommodativeFacilityBi || "-"}</p>
                <p>AC/A 비: {selected.payload.special.acA || "-"}</p>
                <p>NRA: {selected.payload.special.nra || "-"}</p>
                <p>PRA: {selected.payload.special.pra || "-"}</p>
                <p>입체시 검사: {selected.payload.special.stereoTest || "-"}</p>
                <p>억제 검사: {selected.payload.special.suppressionTest || "-"}</p>
                <p>버전스 용이성: {selected.payload.special.vergenceFacility || "-"}</p>
                <p>주시시차 검사: {selected.payload.special.fixationDisparity || "-"}</p>
                <p>추적운동성: {selected.payload.special.pursuits || "-"}</p>
                <p>Prism: {selected.payload.special.prism || "-"}</p>
                <p>조절 근점: {selected.payload.special.accommodativeNearPoint || "-"}</p>
                <p>메모: {selected.payload.special.notes || "-"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
