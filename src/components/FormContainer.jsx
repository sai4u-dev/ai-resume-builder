import { useDispatch, useSelector } from 'react-redux'
import { updateData, updateFormRender, updateBackRender } from '../features/formDataSlice'
import { FORM_SECTIONS, getLabel, SECTION_TITLES, isRequiredFieldsFilled, validateField } from '../constant'
import { useNavigate } from 'react-router-dom'
import RenderingBasicForm from './RenderBasicForm'
import NestedForm from './NestedForm'
import { useEffect, useState } from 'react'

const containerStyles = `
  .fc-root {
    font-family: 'Outfit', sans-serif;
    --violet: #8B5CF6;
    --violet-2: #A78BFA;
    --violet-deep: #6D28D9;
    --line: rgba(255,255,255,0.08);
  }

  .fc-wrapper {
    width: 100%;
    padding: 0;
    background: transparent;
    color: #F5F5F7;
  }

  .fc-inner { max-width: 720px; margin: 0 auto; }

  /* Section header */
  .fc-section-header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 24px;
  }
  .fc-section-tag {
    font-family: 'Outfit', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #A78BFA;
    background: rgba(139,92,246,0.1);
    border: 1px solid rgba(139,92,246,0.25);
    padding: 5px 11px;
    border-radius: 999px;
  }
  .fc-section-tag.light { color: #A78BFA; background: rgba(139,92,246,0.1); border-color: rgba(139,92,246,0.25); }
  .fc-title {
    font-family: 'Outfit', sans-serif;
    font-size: 30px;
    font-weight: 600;
    letter-spacing: -0.035em;
    color: #FFFFFF;
    margin: 0;
    text-transform: capitalize;
  }
  .fc-title.light { color: #FFFFFF; }

  /* Form card */
  .fc-card {
    border-radius: 20px;
    padding: 30px;
    position: relative;
    overflow: visible;
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.08);
    box-shadow: 0 24px 80px rgba(0,0,0,0.35);
    backdrop-filter: blur(20px);
  }
  .fc-card.light {
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.08);
    box-shadow: 0 24px 80px rgba(0,0,0,0.35);
  }
  .fc-card::before {
    content: '';
    position: absolute;
    top: 0; left: 24px; right: 24px;
    height: 1px;
    background: linear-gradient(to right, transparent, rgba(167,139,250,0.6), transparent);
  }

  /* Button row */
  .fc-btn-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 30px;
    padding-top: 22px;
    border-top: 1px solid rgba(255,255,255,0.07);
  }

  /* Previous button */
  .fc-btn-prev {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    border: 1px solid rgba(255,255,255,0.14);
    color: #E4E4E7;
    background: transparent;
    transition: all 0.2s ease;
    font-family: 'Outfit', sans-serif;
  }
  .fc-btn-prev:hover { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.28); }
  .fc-btn-prev.light { border-color: rgba(255,255,255,0.14); color: #E4E4E7; background: transparent; }

  /* Next / Submit button */
  .fc-btn-next {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 26px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid rgba(167,139,250,0.4);
    color: #fff;
    background: linear-gradient(135deg, #8B5CF6, #6D28D9);
    transition: all 0.2s ease;
    font-family: 'Outfit', sans-serif;
    box-shadow: 0 6px 24px rgba(139,92,246,0.3);
  }
  .fc-btn-next:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 10px 34px rgba(139,92,246,0.45);
    filter: brightness(1.06);
  }
  .fc-btn-next:active:not(:disabled) { transform: translateY(0); }
  .fc-btn-next:disabled {
    background: rgba(255,255,255,0.05);
    color: #71717A;
    border-color: rgba(255,255,255,0.08);
    cursor: not-allowed;
    box-shadow: none;
  }

  .fc-btn-spacer { flex: 1; }
  .fc-arrow { font-size: 15px; line-height: 1; }
`;

function FormContainer({ setSubmittedFormCount, submittedFormCount }) {
    const currentForm = useSelector((state) => state.formData.currentForm)
    const renderingArray = useSelector((state) => state.formData.renderingQuestions)
    const darkMode = useSelector((state) => state.theme)
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const sectionTitle = SECTION_TITLES[currentForm]
    const isFinalSection = [FORM_SECTIONS.CERTIFICATIONS].includes(currentForm)
    const [errors, setErrors] = useState({})
    const isDisabled = !isRequiredFieldsFilled(renderingArray)

    useEffect(() => {
        document.title = `${currentForm} - Resume Builder`
    }, [currentForm])

    let isNested = false
    if (renderingArray && typeof renderingArray === 'object' && !Array.isArray(renderingArray)) {
        const values = Object.values(renderingArray || {})
        const allValuesAreArrays = values.every((value) => Array.isArray(value))
        isNested = allValuesAreArrays
    }

    function getData(e) {
        e.preventDefault()
        if (isDisabled) return
        if (!isRequiredFieldsFilled(renderingArray)) return
        dispatch(updateFormRender())
        if (isFinalSection) navigate('/preview')
        localStorage.setItem('submittedFormCount', submittedFormCount + 1)
        setSubmittedFormCount((prev) => prev + 1)
    }

    function inputChange(text, item, subSectionKey = null) {
        const updatedItem = { ...item, answer: text }
        const result = validateField(updatedItem)
        setErrors((prev) => {
            const copy = { ...prev }
            if (!result.valid) copy[item.id] = result.message
            else delete copy[item.id]
            return copy
        })
        dispatch(updateData({ answer: text, questionId: item.id, section: currentForm, subSectionKey: subSectionKey || null }))
    }

    function goBack() {
        dispatch(updateBackRender())
        setSubmittedFormCount((prev) => Math.max(prev - 1, 0))
    }

    const dm = darkMode ? 'dark' : 'light'

    return (
        <div className={`fc-root fc-wrapper ${dm}`}>
            <style>{containerStyles}</style>

            <div className="fc-inner">
                {/* Section header */}
                <div className="fc-section-header">
                    <span className={`fc-section-tag ${dm}`}>Section</span>
                    <h2 className={`fc-title ${dm}`}>{sectionTitle}</h2>
                </div>

                {/* Form card */}
                <form className={`fc-card ${dm}`} onSubmit={getData}>
                    {isNested ? (
                        <NestedForm
                            nestedData={renderingArray}
                            section={currentForm}
                            labelFormatter={(key) => getLabel(currentForm, key)}
                            inputChange={inputChange}
                        />
                    ) : (
                        <RenderingBasicForm
                            questions={Array.isArray(renderingArray) ? renderingArray : Object.values(renderingArray || {})}
                            inputChange={inputChange}
                            section={currentForm}
                            errors={errors}
                            labelFormatter={(key) => getLabel(currentForm, key)}
                        />
                    )}

                    {/* Button row */}
                    <div className={`fc-btn-row ${dm}`}>
                        {currentForm !== FORM_SECTIONS.INTRO ? (
                            <button type="button" onClick={goBack} className={`fc-btn-prev ${dm}`}>
                                <span className="fc-arrow">←</span> Previous
                            </button>
                        ) : (
                            <span className="fc-btn-spacer" />
                        )}

                        <button type="submit" disabled={isDisabled} className="fc-btn-next">
                            {isFinalSection ? 'Submit' : 'Next'} <span className="fc-arrow">→</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default FormContainer