import React, { useEffect, useMemo, useState } from "react";

const emptyForm = () => ({
  id: null,
  name: "",
  phone: "",
  birthDate: "",
  gender: "",
  memo: "",
  cornealDiameter: "",
  pupilSize: "",
  pd: "",
  rxR_sph: "",
  rxR_cyl: "",
  rxR_axis: "",
  rxR_add: "",
  rxL_sph: "",
  rxL_cyl: "",
  rxL_axis: "",
  rxL_add: "",
  recR_sph: "",
  recR_cyl: "",
  recR_axis: "",
  recR_add: "",
  recL_sph: "",
  recL_cyl: "",
  recL_axis: "",
  recL_add: "",
  glare: "",
  phoria: "",
  prism: "",
  accommodativeNearPoint: "",
  convergenceNearPoint: "",
  fusionalReserve: "",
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

export default function App() {
  const [dbPath, setDbPath] = useState("");
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState("");
  const [view, setView] = useState("form");
  const [form, setForm] = useState(emptyForm());
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const hasApi = typeof window !== "undefined" && window.api;

  const recommendedDefaults = useMemo(() => {
    return {
      recR_sph: form.rxR_sph,
      recR_cyl: form.rxR_cyl,
      recR_axis: form.rxR_axis,
      recR_add: form.rxR_add,
      recL_sph: form.rxL_sph,
      recL_cyl: form.rxL_cyl,
      recL_axis: form.rxL_axis,
      recL_add: form.rxL_add
    };
  }, [
    form.rxR_sph,
    form.rxR_cyl,
    form.rxR_axis,
    form.rxR_add,
    form.rxL_sph,
    form.rxL_cyl,
    form.rxL_axis,
    form.rxL_add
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
        } catch (error) {
          setDbError("DB를 열 수 없습니다. 경로를 다시 설정해주세요.");
          setDbReady(false);
        }
      }
    };
    initDb();
  }, [hasApi]);

  useEffect(() => {
    if (!dbReady || view !== "list") return;
    const load = async () => {
      const rows = await window.api.listRecords(search.trim());
      setRecords(rows || []);
    };
    load();
  }, [dbReady, view, search]);

  const handleField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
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
        memo: form.memo.trim()
      },
      basic: {
        cornealDiameter: toNumber(form.cornealDiameter),
        pupilSize: toNumber(form.pupilSize),
        pd: toNumber(form.pd)
      },
      prescription: {
        right: {
          sph: toNumber(form.rxR_sph),
          cyl: toNumber(form.rxR_cyl),
          axis: toNumber(form.rxR_axis),
          add: toNumber(form.rxR_add)
        },
        left: {
          sph: toNumber(form.rxL_sph),
          cyl: toNumber(form.rxL_cyl),
          axis: toNumber(form.rxL_axis),
          add: toNumber(form.rxL_add)
        }
      },
      recommended: {
        right: {
          sph: toNumber(valueOrDefault(form.recR_sph, form.rxR_sph)),
          cyl: toNumber(valueOrDefault(form.recR_cyl, form.rxR_cyl)),
          axis: toNumber(valueOrDefault(form.recR_axis, form.rxR_axis)),
          add: toNumber(valueOrDefault(form.recR_add, form.rxR_add))
        },
        left: {
          sph: toNumber(valueOrDefault(form.recL_sph, form.rxL_sph)),
          cyl: toNumber(valueOrDefault(form.recL_cyl, form.rxL_cyl)),
          axis: toNumber(valueOrDefault(form.recL_axis, form.rxL_axis)),
          add: toNumber(valueOrDefault(form.recL_add, form.rxL_add))
        }
      },
      special: {
        glare: form.glare.trim(),
        phoria: form.phoria.trim(),
        prism: form.prism.trim(),
        accommodativeNearPoint: form.accommodativeNearPoint.trim(),
        convergenceNearPoint: form.convergenceNearPoint.trim(),
        fusionalReserve: form.fusionalReserve.trim(),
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
                <input type="date" value={form.birthDate} onChange={handleField("birthDate")} />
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
                <label>메모</label>
                <textarea value={form.memo} onChange={handleField("memo")} />
              </div>
            </section>

            <section className="card">
              <h3>기본 측정 정보</h3>
              <div className="field">
                <label>각막 직경 (mm)</label>
                <input type="number" step="0.01" value={form.cornealDiameter} onChange={handleField("cornealDiameter")} />
              </div>
              <div className="field">
                <label>동공 크기 (mm)</label>
                <input type="number" step="0.01" value={form.pupilSize} onChange={handleField("pupilSize")} />
              </div>
              <div className="field">
                <label>PD (mm)</label>
                <input type="number" step="0.1" value={form.pd} onChange={handleField("pd")} />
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
                </div>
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
                </div>
              </div>
            </section>

            <section className="card">
              <h3>특이사항 및 양안시 정보</h3>
              <div className="field">
                <label>빛 번짐</label>
                <input value={form.glare} onChange={handleField("glare")} placeholder="예: 야간 빛 번짐 심함" />
              </div>
              <div className="field">
                <label>사위량</label>
                <input value={form.phoria} onChange={handleField("phoria")} placeholder="예: exo 4Δ" />
              </div>
              <div className="field">
                <label>Prism 양</label>
                <input value={form.prism} onChange={handleField("prism")} placeholder="예: 2Δ BO" />
              </div>
              <div className="field">
                <label>조절 근점 (NPA)</label>
                <input value={form.accommodativeNearPoint} onChange={handleField("accommodativeNearPoint")} placeholder="예: 12cm" />
              </div>
              <div className="field">
                <label>폭주 근점 (NPC)</label>
                <input value={form.convergenceNearPoint} onChange={handleField("convergenceNearPoint")} placeholder="예: 8cm" />
              </div>
              <div className="field">
                <label>융합예비력 검사</label>
                <input value={form.fusionalReserve} onChange={handleField("fusionalReserve")} placeholder="예: PFV 20/15/10" />
              </div>
              <div className="field">
                <label>추가 메모</label>
                <textarea value={form.specialNotes} onChange={handleField("specialNotes")} />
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
              <button className="ghost" onClick={() => setSearch("")}>초기화</button>
            </div>

            <div className="list__grid">
              {records.map((record) => (
                <div key={record.id} className="record-card">
                  <div>
                    <h4>{record.name}</h4>
                    <p>{new Date(record.createdAt).toLocaleString("ko-KR")}</p>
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
                <p>메모: {selected.payload.patient.memo || "-"}</p>
              </div>
              <div>
                <h4>측정 정보</h4>
                <p>각막 직경: {selected.payload.basic.cornealDiameter ?? "-"} mm</p>
                <p>동공 크기: {selected.payload.basic.pupilSize ?? "-"} mm</p>
                <p>PD: {selected.payload.basic.pd ?? "-"} mm</p>
              </div>
              <div>
                <h4>현재 처방값</h4>
                <p>R: SPH {formatDiopter(selected.payload.prescription.right.sph)}, CYL {formatDiopter(selected.payload.prescription.right.cyl)}, AXIS {formatAxis(selected.payload.prescription.right.axis)}, ADD {formatDiopter(selected.payload.prescription.right.add)}</p>
                <p>L: SPH {formatDiopter(selected.payload.prescription.left.sph)}, CYL {formatDiopter(selected.payload.prescription.left.cyl)}, AXIS {formatAxis(selected.payload.prescription.left.axis)}, ADD {formatDiopter(selected.payload.prescription.left.add)}</p>
              </div>
              <div>
                <h4>추천 처방값</h4>
                <p>R: SPH {formatDiopter(selected.payload.recommended.right.sph)}, CYL {formatDiopter(selected.payload.recommended.right.cyl)}, AXIS {formatAxis(selected.payload.recommended.right.axis)}, ADD {formatDiopter(selected.payload.recommended.right.add)}</p>
                <p>L: SPH {formatDiopter(selected.payload.recommended.left.sph)}, CYL {formatDiopter(selected.payload.recommended.left.cyl)}, AXIS {formatAxis(selected.payload.recommended.left.axis)}, ADD {formatDiopter(selected.payload.recommended.left.add)}</p>
              </div>
              <div>
                <h4>특이사항</h4>
                <p>빛 번짐: {selected.payload.special.glare || "-"}</p>
                <p>사위량: {selected.payload.special.phoria || "-"}</p>
                <p>Prism: {selected.payload.special.prism || "-"}</p>
                <p>조절 근점: {selected.payload.special.accommodativeNearPoint || "-"}</p>
                <p>폭주 근점: {selected.payload.special.convergenceNearPoint || "-"}</p>
                <p>융합예비력: {selected.payload.special.fusionalReserve || "-"}</p>
                <p>메모: {selected.payload.special.notes || "-"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
