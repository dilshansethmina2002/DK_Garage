import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
    Shield, CheckCircle2, AlertCircle, ArrowLeft, Camera,
    FileText, DollarSign, RefreshCw, Check, Printer, Wrench,
    Car, Gauge, Image as ImageIcon
} from 'lucide-react';
import API from '../api';
import ValuationPrintView from '../components/ValuationPrintView.jsx';

const TABS = [
    { id: 'identification', label: '1. Vehicle Identification', Icon: Car },
    { id: 'technical', label: '2. Technical Evaluation', Icon: Wrench },
    { id: 'evaluationTab2', label: '3. Road Test & Values', Icon: Gauge },
    { id: 'photos', label: '4. Photo Documentation', Icon: ImageIcon }
];

const INITIAL_FORM_STATE = {
    reportNo: '',
    serialNo: '',
    company: '',
    branch: '',
    vehicleTypeCategory: '',
    contactPerson: 'K.K Daminda',
    telephone: '',
    opinionProvidedTo: '',
    placeOfInspection: 'Galle',
    inspectionDate: new Date().toISOString().split('T')[0],
    inspectionTime: '',
    convertedDateType: '',
    identification: {
        registrationNo: '', make: '', model: '', chassisNo: '', engineNo: '',
        classification: '', countryOfOrigin: '', countryOfUsed: '', yearOfManufacture: '',
        dateOfRegistration: '', length: '', fuelSystem: '', unladenWeight: '',
        grossWeight: '', previousOwners: '', importer: '', currentOwner: '', extraOptions: '',
        typeOfFuel: '', switchKeyNo: '', meterReading: '', dateOfImport: '', dateOfClearing: '',
        colour: '', justLow: '', seatingCapacity: '', fourWheelDrive: '', engineCapacity: '',
        complianceWithCR: '', complianceComments: ''
    },
    technical: {
        transmission: {
            gearBoxType: '', gearBoxCondition: '', clutchType: '',
            clutchCondition: '', shafting: '', differential: '', gearSelection: ''
        },
        suspension: { front: '', rear: '' },
        brakes: {
            footBrakesType: '', footBrakesCondition: '', parkingBrakes: ''
        },
        steering: { steeringType: '', steeringCondition: '' },
        chassisCondition: '',
        bodyCondition: '',
        specialFeatures: '',
        engine: { condition: '', status: '', overhaulDoneOn: '', replacedOn: '' },
        tyres: {
            front: { size: '', conditionPercent: '' },
            rear: { size: '', conditionPercent: '' },
            spare: { size: '', conditionPercent: '' },
            wheels: ''
        },
        electricalSystem: {
            starter: '', wipers: '', horn: '', lights: '', meters: '', alternator: ''
        },
        majorRepairs: {
            neededWithinYear: '',
            bodyPartReplaced: '',
            accident: '',
            writeOffByInsurance: '',
            comments: ''
        },
        environmentCompliance: {
            status: '',
            comments: ''
        },
        options: {
            powerShutter: '',
            powerMirrors: '',
            airConditioner: '',
            specialFeatures: ''
        }
    },
    evaluationTab2: {
        roadTest: { doneOn: '', notDoneBecause: '', averageFuelConsumption: '' },
        majorRepairs: {
            neededWithinYear: '',
            bodyPartReplaced: '',
            accident: '',
            writeOffByInsurance: '',
            comments: ''
        },
        maintenance: { mechanical: '', body: '', internalTrimType: '', internalTrim: '' },
        availabilityOfSpares: { bodyParts: '', engineParts: '', accessories: '' },
        doors: '', roofType: '', bodyType: '', generalCondition: '', batteries: '',
        impactOnGovPolicies: '', complianceWithEnvRegulations: '', comments: '',
        marketValue: '', marketValueWords: '', forcedSaleValue: '', forcedSaleValueWords: '',
        travelingCharge: 0, valuationCharge: 0
    },
    photos: { chassisNoPhoto: '', engineNoPhoto: '', vehiclePhotos: [] }
};

const formatDateInput = (val) => {
    if (!val) return '';
    try {
        return new Date(val).toISOString().split('T')[0];
    } catch {
        return '';
    }
};

// Deep merge fetched record with INITIAL_FORM_STATE so missing nested fields never crash
const mergeWithDefaults = (fetched = {}) => {
    const idData = fetched.identification || {};
    const tech = fetched.technical || {};
    const eval2 = fetched.evaluationTab2 || {};
    const photos = fetched.photos || {};

    return {
        ...INITIAL_FORM_STATE,
        ...fetched,
        inspectionDate: formatDateInput(fetched.inspectionDate) || INITIAL_FORM_STATE.inspectionDate,
        identification: {
            ...INITIAL_FORM_STATE.identification,
            ...idData,
            dateOfRegistration: formatDateInput(idData.dateOfRegistration),
            dateOfImport: formatDateInput(idData.dateOfImport),
            dateOfClearing: formatDateInput(idData.dateOfClearing)
        },
        technical: {
            ...INITIAL_FORM_STATE.technical,
            ...tech,
            transmission: { ...INITIAL_FORM_STATE.technical.transmission, ...(tech.transmission || {}) },
            suspension: { ...INITIAL_FORM_STATE.technical.suspension, ...(tech.suspension || {}) },
            brakes: { ...INITIAL_FORM_STATE.technical.brakes, ...(tech.brakes || {}) },
            steering: {
                ...INITIAL_FORM_STATE.technical.steering,
                ...(tech.steering || {}),
                steeringType: tech.steering?.steeringType || tech.steering?.type || '',
                steeringCondition: tech.steering?.steeringCondition || tech.steering?.condition || ''
            },
            engine: { ...INITIAL_FORM_STATE.technical.engine, ...(tech.engine || {}) },
            tyres: {
                ...INITIAL_FORM_STATE.technical.tyres,
                ...(tech.tyres || {}),
                front: { ...INITIAL_FORM_STATE.technical.tyres.front, ...(tech.tyres?.front || {}) },
                rear: { ...INITIAL_FORM_STATE.technical.tyres.rear, ...(tech.tyres?.rear || {}) },
                spare: { ...INITIAL_FORM_STATE.technical.tyres.spare, ...(tech.tyres?.spare || {}) }
            },
            electricalSystem: { ...INITIAL_FORM_STATE.technical.electricalSystem, ...(tech.electricalSystem || {}) },
            majorRepairs: { ...INITIAL_FORM_STATE.technical.majorRepairs, ...(tech.majorRepairs || {}) },
            environmentCompliance: { ...INITIAL_FORM_STATE.technical.environmentCompliance, ...(tech.environmentCompliance || {}) },
            options: { ...INITIAL_FORM_STATE.technical.options, ...(tech.options || {}) }
        },
        evaluationTab2: {
            ...INITIAL_FORM_STATE.evaluationTab2,
            ...eval2,
            roadTest: { ...INITIAL_FORM_STATE.evaluationTab2.roadTest, ...(eval2.roadTest || {}) },
            majorRepairs: { ...INITIAL_FORM_STATE.evaluationTab2.majorRepairs, ...(eval2.majorRepairs || {}) },
            maintenance: { ...INITIAL_FORM_STATE.evaluationTab2.maintenance, ...(eval2.maintenance || {}) },
            availabilityOfSpares: { ...INITIAL_FORM_STATE.evaluationTab2.availabilityOfSpares, ...(eval2.availabilityOfSpares || {}) }
        },
        photos: {
            ...INITIAL_FORM_STATE.photos,
            ...photos,
            vehiclePhotos: Array.isArray(photos.vehiclePhotos) ? photos.vehiclePhotos : []
        }
    };
};

// Utility function to convert numbers to uppercase words
const convertNumberToWords = (amount) => {
    if (!amount || Number(amount) <= 0) return '';

    const single = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
    const double = ['TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
    const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
    const scale = ['', 'THOUSAND', 'MILLION', 'BILLION'];

    let words = [];
    let num = Math.floor(Number(amount));
    let scaleIdx = 0;

    while (num > 0) {
        let chunk = num % 1000;
        if (chunk > 0) {
            let chunkWords = [];
            if (chunk > 99) {
                chunkWords.push(single[Math.floor(chunk / 100)] + ' HUNDRED');
                chunk %= 100;
            }
            if (chunk > 9 && chunk < 20) {
                chunkWords.push(double[chunk - 10]);
            } else {
                if (chunk > 19) {
                    chunkWords.push(tens[Math.floor(chunk / 10)]);
                    chunk %= 10;
                }
                if (chunk > 0) {
                    chunkWords.push(single[chunk]);
                }
            }
            if (scale[scaleIdx]) {
                chunkWords.push(scale[scaleIdx]);
            }
            words.unshift(chunkWords.join(' '));
        }
        num = Math.floor(num / 1000);
        scaleIdx++;
    }
    return words.length > 0 ? words.join(' ') + ' ONLY' : '';
};

const inputBaseClass =
    'w-full p-2.5 border-2 border-slate-200 rounded-xl text-xs font-bold bg-slate-50 focus:bg-white outline-none focus:border-slate-800 transition-colors';
const compactInputClass =
    'w-full p-2 border border-slate-300 rounded-lg text-xs font-bold bg-white focus:border-slate-800 outline-none transition-colors';

const ValuationWorkspace = () => {
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('identification');
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [validationErrors, setValidationErrors] = useState({});
    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [uploadingSlot, setUploadingSlot] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const chassisInputRef = useRef(null);
    const engineInputRef = useRef(null);
    const vehicleFrontInputRef = useRef(null);
    const vehicleRearInputRef = useRef(null);

    useEffect(() => {
        if (!isEditMode) return;
        const fetchRecord = async () => {
            try {
                setLoading(true);
                const res = await API.get(`/api/valuations/${id}`);
                setFormData(mergeWithDefaults(res.data));
            } catch (err) {
                setErrorMessage('Failed to load valuation report details.');
            } finally {
                setLoading(false);
            }
        };
        fetchRecord();
    }, [id, isEditMode]);

    const handleNestedChange = (section, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: { ...(prev[section] || {}), [field]: value }
        }));
        const errorKey = `${section}.${field}`;
        if (validationErrors[errorKey]) {
            setValidationErrors(prev => {
                const updated = { ...prev };
                delete updated[errorKey];
                return updated;
            });
        }
    };

    const handleDeepNestedChange = (section, subSection, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...(prev[section] || {}),
                [subSection]: {
                    ...(prev[section]?.[subSection] || {}),
                    [field]: value
                }
            }
        }));
    };

    const handleTyreChange = (position, prop, value) => {
        setFormData(prev => ({
            ...prev,
            technical: {
                ...prev.technical,
                tyres: {
                    ...prev.technical.tyres,
                    [position]: {
                        ...(prev.technical?.tyres?.[position] || {}),
                        [prop]: value
                    }
                }
            }
        }));
    };

    const handlePhotoUpload = async (e, type, index = null) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const slotKey = index !== null ? `${type}-${index}` : type;
        const uploadPayload = new FormData();

        if (type === 'chassisNoPhoto') {
            uploadPayload.append('chassisNoPhoto', files[0]);
        } else if (type === 'engineNoPhoto') {
            uploadPayload.append('engineNoPhoto', files[0]);
        } else if (type === 'vehiclePhotos') {
            uploadPayload.append('vehiclePhotos', files[0]);
        }

        try {
            setUploadingSlot(slotKey);
            setErrorMessage(null);
            const res = await API.post('/api/valuations/upload-photos', uploadPayload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setFormData(prev => {
                const updatedPhotos = { ...(prev.photos || {}) };

                if (type === 'chassisNoPhoto') {
                    updatedPhotos.chassisNoPhoto = res.data.chassisNoPhoto || prev.photos?.chassisNoPhoto;
                } else if (type === 'engineNoPhoto') {
                    updatedPhotos.engineNoPhoto = res.data.engineNoPhoto || prev.photos?.engineNoPhoto;
                } else if (type === 'vehiclePhotos') {
                    const currentVehiclePhotos = [...(prev.photos?.vehiclePhotos || [])];
                    while (currentVehiclePhotos.length < 2) {
                        currentVehiclePhotos.push(null);
                    }
                    currentVehiclePhotos[index] = res.data.vehiclePhotos?.[0] || currentVehiclePhotos[index];
                    updatedPhotos.vehiclePhotos = currentVehiclePhotos;
                }

                return { ...prev, photos: updatedPhotos };
            });
            setSuccessMessage('Photo uploaded successfully.');
        } catch (err) {
            setErrorMessage(err.response?.data?.message || 'Failed to upload photo to storage.');
        } finally {
            setUploadingSlot(null);
            e.target.value = '';
        }
    };

    const validateForm = () => {
        const errors = {};
        const missingFields = [];

        if (!formData.reportNo || String(formData.reportNo).trim() === '') {
            errors['reportNo'] = 'Report Number is required';
            missingFields.push('Report Number');
        }

        const idFields = [
            { key: 'registrationNo', label: '1.1 Registration No' },
            { key: 'make', label: '1.2 Make' },
            { key: 'model', label: '1.3 Model' },
            { key: 'chassisNo', label: '1.4 Chassis No' },
            { key: 'engineNo', label: '1.5 Engine No' }
        ];

        let hasIdentificationError = false;
        idFields.forEach(({ key, label }) => {
            if (!formData.identification?.[key] || String(formData.identification[key]).trim() === '') {
                errors[`identification.${key}`] = `${label} is required`;
                missingFields.push(label);
                hasIdentificationError = true;
            }
        });

        let hasEvaluationError = false;
        if (
            formData.evaluationTab2?.marketValue === '' ||
            formData.evaluationTab2?.marketValue === null ||
            formData.evaluationTab2?.marketValue === undefined
        ) {
            errors['evaluationTab2.marketValue'] = '7.0 Market Value is required';
            missingFields.push('7.0 Market Value');
            hasEvaluationError = true;
        }

        if (
            formData.evaluationTab2?.forcedSaleValue === '' ||
            formData.evaluationTab2?.forcedSaleValue === null ||
            formData.evaluationTab2?.forcedSaleValue === undefined
        ) {
            errors['evaluationTab2.forcedSaleValue'] = '8.0 Forced Sale Value is required';
            missingFields.push('8.0 Forced Sale Value');
            hasEvaluationError = true;
        }

        setValidationErrors(errors);

        if (missingFields.length > 0) {
            if (hasIdentificationError && activeTab !== 'identification') {
                setActiveTab('identification');
            } else if (!hasIdentificationError && hasEvaluationError && activeTab !== 'evaluationTab2') {
                setActiveTab('evaluationTab2');
            }

            setErrorMessage(`Please fill all required fields: ${missingFields.join(', ')}`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage(null);
        setSuccessMessage(null);

        if (!validateForm()) return;

        setSaving(true);
        const payload = JSON.parse(JSON.stringify(formData));

        if (payload.evaluationTab2) {
            payload.evaluationTab2.marketValue = Number(payload.evaluationTab2.marketValue) || 0;
            payload.evaluationTab2.forcedSaleValue = Number(payload.evaluationTab2.forcedSaleValue) || 0;
            payload.evaluationTab2.travelingCharge = Number(payload.evaluationTab2.travelingCharge) || 0;
            payload.evaluationTab2.valuationCharge = Number(payload.evaluationTab2.valuationCharge) || 0;
        }

        if (payload.identification) {
            if (!payload.identification.dateOfRegistration) delete payload.identification.dateOfRegistration;
            if (!payload.identification.dateOfImport) delete payload.identification.dateOfImport;
            if (!payload.identification.dateOfClearing) delete payload.identification.dateOfClearing;
        }

        try {
            if (isEditMode) {
                await API.put(`/api/valuations/${id}`, payload);
                setSuccessMessage('Valuation Report updated successfully.');
            } else {
                const res = await API.post('/api/valuations', payload);
                setSuccessMessage('Valuation Report generated and saved.');
                const newId = res.data?.valuation?._id || res.data?._id || res.data?.valuation?.reportNo;
                if (newId) {
                    navigate(`/valuations/workspace/${newId}`);
                }
            }
        } catch (err) {
            setErrorMessage(err.response?.data?.message || 'Failed to persist valuation report.');
        } finally {
            setSaving(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const tabHasErrors = (tabId) => {
        const keys = Object.keys(validationErrors);
        if (tabId === 'identification') return keys.some(k => k.startsWith('identification.'));
        if (tabId === 'evaluationTab2') return keys.some(k => k.startsWith('evaluationTab2.'));
        return false;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-8">
                <div className="bg-white px-6 py-4 rounded-2xl border-2 border-slate-200 shadow-xs flex items-center gap-3 text-slate-800 font-extrabold text-sm">
                    <RefreshCw className="w-5 h-5 text-[#BC0202] animate-spin" />
                    Loading Valuation Workspace...
                </div>
            </div>
        );
    }

    return (
        <>
            {/* DATALISTS */}
            <datalist id="make-options">
                <option value="TOYOTA" />
                <option value="MITSUBISHI" />
                <option value="NISSAN" />
                <option value="HONDA" />
                <option value="SUZUKI" />
                <option value="MAZDA" />
                <option value="ISUZU" />
                <option value="TATA" />
                <option value="LEYLAND" />
                <option value="MAHINDRA" />
                <option value="BAJAJ" />
                <option value="TVS" />
            </datalist>

            <datalist id="classification-options">
                <option value="MOTOR CAR" />
                <option value="MOTOR CYCLE" />
                <option value="MOTOR LORRY" />
                <option value="DUAL PURPOSE VEHICLE" />
                <option value="THREE WHEELER" />
                <option value="TRACTOR" />
            </datalist>

            <datalist id="country-options">
                <option value="Japan" />
                <option value="Sri Lanka" />
                <option value="India" />
                <option value="UK" />
                <option value="China" />
                <option value="South Korea" />
                <option value="Germany" />
            </datalist>

            <datalist id="fuel-type-options">
                <option value="Diesel" />
                <option value="Petrol" />
                <option value="Hybrid" />
                <option value="Electric" />
            </datalist>

            <datalist id="fuel-system-options">
                <option value="DI" />
                <option value="EFI" />
                <option value="Carburetor" />
                <option value="CRDi" />
            </datalist>

            <datalist id="colour-options">
                <option value="White" />
                <option value="Black" />
                <option value="Silver" />
                <option value="Grey" />
                <option value="Red" />
                <option value="Blue" />
                <option value="Green" />
            </datalist>

            <datalist id="condition-options">
                <option value="Excellent" />
                <option value="Good" />
                <option value="Fair" />
                <option value="Poor" />
                <option value="Applicable" />
                <option value="Not Applicable" />
            </datalist>

            <datalist id="functioning-options">
                <option value="Functioning" />
                <option value="Not Functioning" />
                <option value="Needs Repair" />
                <option value="-" />
            </datalist>

            <datalist id="availability-options">
                <option value="Available" />
                <option value="Readily Available" />
                <option value="Scarce" />
                <option value="Import Required" />
            </datalist>

            <datalist id="yes-no-options">
                <option value="Yes" />
                <option value="No" />
                <option value="None Observed" />
                <option value="N/A" />
            </datalist>

            <datalist id="body-type-options">
                <option value="Open" />
                <option value="Closed" />
                <option value="Saloon" />
                <option value="Hatchback" />
                <option value="SUV" />
                <option value="Station Wagon" />
            </datalist>

            <datalist id="roof-type-options">
                <option value="Flat" />
                <option value="High Roof" />
                <option value="Standard" />
                <option value="Canopy" />
                <option value="Open" />
            </datalist>

            <datalist id="transmission-type-options">
                <option value="Manual" />
                <option value="Automatic" />
                <option value="CVT" />
                <option value="AMT" />
            </datalist>

            <datalist id="clutch-type-options">
                <option value="Single Dry Plate" />
                <option value="Dual Clutch (DCT)" />
                <option value="Torque Converter" />
                <option value="Hydraulic" />
                <option value="Mechanical / Cable" />
                <option value="N/A" />
            </datalist>

            <datalist id="steering-type-options">
                <option value="Electric Power Steering (EPS)" />
                <option value="Hydraulic Power Steering" />
                <option value="Rack and Pinion" />
                <option value="Manual" />
            </datalist>

            <datalist id="brake-type-options">
                <option value="Disc / Drum" />
                <option value="All Disc (ABS)" />
                <option value="Hydraulic" />
                <option value="Air Brakes" />
            </datalist>

            <datalist id="engine-status-options">
                <option value="Original / Operational" />
                <option value="Replaced" />
                <option value="Overhauled" />
                <option value="Needs Overhaul" />
            </datalist>

            <datalist id="wheels-options">
                <option value="Normal" />
                <option value="Alloy" />
                <option value="Steel" />
            </datalist>

            <datalist id="option-status-options">
                <option value="Available / Working" />
                <option value="Available (Front Only)" />
                <option value="Available (Retractable)" />
                <option value="Not Available / Manual" />
                <option value="Faulty" />
            </datalist>

            <datalist id="ac-type-options">
                <option value="Single A/C" />
                <option value="Dual A/C" />
                <option value="Central A/C" />
                <option value="Climate Control" />
                <option value="Not Available" />
            </datalist>

            <datalist id="compliance-options">
                <option value="Complied (Emission Test Passed)" />
                <option value="Complied" />
                <option value="Not Complied" />
                <option value="Exempt" />
            </datalist>

            <datalist id="trim-type-options">
                <option value="Fabric / Cloth" />
                <option value="Leather" />
                <option value="Synthetic Leather / Rexine" />
                <option value="Velour / Suede" />
                <option value="Vinyl / Plastic" />
            </datalist>

            <div className="min-h-screen bg-slate-100/90 p-4 sm:p-6 lg:p-8 font-sans text-slate-900 print:hidden">
                <div className="max-w-[1600px] mx-auto space-y-6">

                    {/* Sticky Top Header */}
                    <div className="bg-white/95 backdrop-blur-xs p-4 sm:p-5 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sticky top-3 z-50">
                        <div>
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-red-50 text-[#BC0202] border border-red-200 mb-1.5">
                                <Shield className="w-3 h-3" /> DK Automobile Valuation System
                            </div>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                                {isEditMode ? `Inspection Report — #${formData.reportNo || id}` : 'New Valuation Certificate'}
                            </h1>
                        </div>

                        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
                            <Link
                                to="/valuations"
                                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back
                            </Link>

                            {isEditMode && (
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                                >
                                    <Printer className="w-4 h-4" /> Print A4 Report
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={saving}
                                className={`bg-[#BC0202] hover:bg-[#830000] text-white px-6 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md border border-[#830000] ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                                {saving ? 'Saving...' : isEditMode ? 'Update Report' : 'Save & Publish'}
                            </button>
                        </div>
                    </div>

                    {/* Feedback Alerts */}
                    {errorMessage && (
                        <div className="bg-red-50 border-2 border-red-300 text-red-900 p-4 rounded-xl flex items-center gap-2.5 text-xs sm:text-sm font-bold shadow-xs">
                            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" /> {errorMessage}
                        </div>
                    )}
                    {successMessage && (
                        <div className="bg-emerald-50 border-2 border-emerald-300 text-emerald-900 p-4 rounded-xl flex items-center gap-2.5 text-xs sm:text-sm font-bold shadow-xs">
                            <Check className="w-5 h-5 text-emerald-600 shrink-0" /> {successMessage}
                        </div>
                    )}

                    {/* Master Inspection Header Form */}
                    <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-xs space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#BC0202]" /> Header Specifications
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">
                                    Report No <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.reportNo}
                                    onChange={e => {
                                        setFormData({ ...formData, reportNo: e.target.value });
                                        if (validationErrors['reportNo']) {
                                            setValidationErrors(prev => {
                                                const u = { ...prev };
                                                delete u['reportNo'];
                                                return u;
                                            });
                                        }
                                    }}
                                    className={`w-full p-2.5 border-2 rounded-xl text-xs font-black bg-slate-50 focus:bg-white outline-none transition-colors ${validationErrors['reportNo']
                                        ? 'border-red-500 ring-2 ring-red-200'
                                        : 'border-slate-200 focus:border-slate-800'
                                        }`}
                                />
                                {validationErrors['reportNo'] && (
                                    <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['reportNo']}</p>
                                )}
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Company</label>
                                <input type="text" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Branch</label>
                                <input type="text" value={formData.branch} onChange={e => setFormData({ ...formData, branch: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">V:Type Category</label>
                                <input type="text" value={formData.vehicleTypeCategory} onChange={e => setFormData({ ...formData, vehicleTypeCategory: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Date</label>
                                <input type="date" value={formData.inspectionDate} onChange={e => setFormData({ ...formData, inspectionDate: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Contact Person</label>
                                <input type="text" value={formData.contactPerson} onChange={e => setFormData({ ...formData, contactPerson: e.target.value })} className={inputBaseClass} />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Tel Contact</label>
                                <input type="text" value={formData.telephone} onChange={e => setFormData({ ...formData, telephone: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Opinion Provided To</label>
                                <input type="text" value={formData.opinionProvidedTo} onChange={e => setFormData({ ...formData, opinionProvidedTo: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Place of Inspection</label>
                                <input type="text" value={formData.placeOfInspection} onChange={e => setFormData({ ...formData, placeOfInspection: e.target.value })} className={inputBaseClass} />
                            </div>
                            <div>
                                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Time of Inspection</label>
                                <input type="text" value={formData.inspectionTime} onChange={e => setFormData({ ...formData, inspectionTime: e.target.value })} className={inputBaseClass} />
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation Controls */}
                    <div>
                        <div className="flex border-b-2 border-slate-300 bg-white rounded-t-2xl px-3 pt-2.5 gap-2 overflow-x-auto">
                            {TABS.map(({ id: tabId, label, Icon }) => {
                                const hasErr = tabHasErrors(tabId);
                                return (
                                    <button
                                        key={tabId}
                                        type="button"
                                        onClick={() => setActiveTab(tabId)}
                                        className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-t-xl transition-all cursor-pointer border-b-4 shrink-0 flex items-center gap-2 ${activeTab === tabId
                                            ? 'border-[#BC0202] text-[#BC0202] bg-red-50/60'
                                            : 'border-transparent text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                                            }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {label}
                                        {hasErr && <span className="w-2 h-2 rounded-full bg-red-600" title="Missing required fields" />}
                                    </button>
                                );
                            })}
                        </div>

                        {/* TAB 1: IDENTIFICATION */}
                        {activeTab === 'identification' && (
                            <div className="bg-white p-6 rounded-b-2xl border-2 border-t-0 border-slate-300 shadow-xs space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">
                                            1.1 Registration No <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.identification.registrationNo}
                                            onChange={e => handleNestedChange('identification', 'registrationNo', e.target.value.toUpperCase())}
                                            className={`w-full p-2.5 border-2 rounded-xl text-xs font-black uppercase bg-slate-50 focus:bg-white outline-none transition-colors ${validationErrors['identification.registrationNo']
                                                ? 'border-red-500 ring-2 ring-red-200'
                                                : 'border-slate-200 focus:border-slate-800'
                                                }`}
                                        />
                                        {validationErrors['identification.registrationNo'] && (
                                            <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['identification.registrationNo']}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">
                                            1.2 Make <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            list="make-options"
                                            value={formData.identification.make}
                                            onChange={e => handleNestedChange('identification', 'make', e.target.value)}
                                            className={`w-full p-2.5 border-2 rounded-xl text-xs font-bold bg-slate-50 focus:bg-white outline-none transition-colors ${validationErrors['identification.make']
                                                ? 'border-red-500 ring-2 ring-red-200'
                                                : 'border-slate-200 focus:border-slate-800'
                                                }`}
                                        />
                                        {validationErrors['identification.make'] && (
                                            <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['identification.make']}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">
                                            1.3 Model <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.identification.model}
                                            onChange={e => handleNestedChange('identification', 'model', e.target.value)}
                                            className={`w-full p-2.5 border-2 rounded-xl text-xs font-bold bg-slate-50 focus:bg-white outline-none transition-colors ${validationErrors['identification.model']
                                                ? 'border-red-500 ring-2 ring-red-200'
                                                : 'border-slate-200 focus:border-slate-800'
                                                }`}
                                        />
                                        {validationErrors['identification.model'] && (
                                            <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['identification.model']}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">
                                            1.4 Chassis No <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.identification.chassisNo}
                                            onChange={e => handleNestedChange('identification', 'chassisNo', e.target.value)}
                                            className={`w-full p-2.5 border-2 rounded-xl text-xs font-black uppercase bg-slate-50 focus:bg-white outline-none transition-colors ${validationErrors['identification.chassisNo']
                                                ? 'border-red-500 ring-2 ring-red-200'
                                                : 'border-slate-200 focus:border-slate-800'
                                                }`}
                                        />
                                        {validationErrors['identification.chassisNo'] && (
                                            <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['identification.chassisNo']}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">
                                            1.5 Engine No <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.identification.engineNo}
                                            onChange={e => handleNestedChange('identification', 'engineNo', e.target.value)}
                                            className={`w-full p-2.5 border-2 rounded-xl text-xs font-black uppercase bg-slate-50 focus:bg-white outline-none transition-colors ${validationErrors['identification.engineNo']
                                                ? 'border-red-500 ring-2 ring-red-200'
                                                : 'border-slate-200 focus:border-slate-800'
                                                }`}
                                        />
                                        {validationErrors['identification.engineNo'] && (
                                            <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['identification.engineNo']}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.6 Classification</label>
                                        <input type="text" list="classification-options" value={formData.identification.classification} onChange={e => handleNestedChange('identification', 'classification', e.target.value)} className={inputBaseClass} />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.7 Country of Origin</label>
                                        <input type="text" list="country-options" value={formData.identification.countryOfOrigin} onChange={e => handleNestedChange('identification', 'countryOfOrigin', e.target.value)} className={inputBaseClass} />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.8 Country of Used</label>
                                        <input type="text" list="country-options" value={formData.identification.countryOfUsed} onChange={e => handleNestedChange('identification', 'countryOfUsed', e.target.value)} className={inputBaseClass} />
                                    </div>

                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.9 Year of Manufacture</label><input type="text" value={formData.identification.yearOfManufacture} onChange={e => handleNestedChange('identification', 'yearOfManufacture', e.target.value)} className={inputBaseClass} /></div>
                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.10 Date of Registration</label><input type="date" value={formData.identification.dateOfRegistration} onChange={e => handleNestedChange('identification', 'dateOfRegistration', e.target.value)} className={inputBaseClass} /></div>
                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.11 Length</label><input type="text" value={formData.identification.length} onChange={e => handleNestedChange('identification', 'length', e.target.value)} className={inputBaseClass} /></div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.12 Fuel System</label>
                                        <input type="text" list="fuel-system-options" value={formData.identification.fuelSystem} onChange={e => handleNestedChange('identification', 'fuelSystem', e.target.value)} className={inputBaseClass} />
                                    </div>

                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.13 Unladen Weight</label><input type="text" value={formData.identification.unladenWeight} onChange={e => handleNestedChange('identification', 'unladenWeight', e.target.value)} className={inputBaseClass} /></div>
                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.14 Gross Weight</label><input type="text" value={formData.identification.grossWeight} onChange={e => handleNestedChange('identification', 'grossWeight', e.target.value)} className={inputBaseClass} /></div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.15 Type of Fuel</label>
                                        <input type="text" list="fuel-type-options" value={formData.identification.typeOfFuel} onChange={e => handleNestedChange('identification', 'typeOfFuel', e.target.value)} className={inputBaseClass} />
                                    </div>

                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.18 Meter Reading</label><input type="text" value={formData.identification.meterReading} onChange={e => handleNestedChange('identification', 'meterReading', e.target.value)} className={inputBaseClass} /></div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.21 Colour</label>
                                        <input type="text" list="colour-options" value={formData.identification.colour} onChange={e => handleNestedChange('identification', 'colour', e.target.value)} className={inputBaseClass} />
                                    </div>

                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.25 Engine Capacity</label><input type="text" value={formData.identification.engineCapacity} onChange={e => handleNestedChange('identification', 'engineCapacity', e.target.value)} className={inputBaseClass} /></div>
                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.26 Previous Owners</label><input type="text" value={formData.identification.previousOwners} onChange={e => handleNestedChange('identification', 'previousOwners', e.target.value)} className={inputBaseClass} /></div>
                                    <div><label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.28 Current Owner Name</label><input type="text" value={formData.identification.currentOwner} onChange={e => handleNestedChange('identification', 'currentOwner', e.target.value)} className={inputBaseClass} /></div>

                                    <div>
                                        <label className="text-[11px] font-black text-slate-700 uppercase block mb-1">1.30 Compliance with CR</label>
                                        <input type="text" list="yes-no-options" value={formData.identification.complianceWithCR} onChange={e => handleNestedChange('identification', 'complianceWithCR', e.target.value)} className={inputBaseClass} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: TECHNICAL EVALUATION */}
                        {activeTab === 'technical' && (
                            <div className="bg-white p-6 rounded-b-2xl border-2 border-t-0 border-slate-300 shadow-xs space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                                    {/* Column 1: 5.1 Transmission */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.1 Transmission</h4>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.1.1 Gear Box</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="text" list="transmission-type-options" value={formData.technical?.transmission?.gearBoxType || ''} onChange={e => handleDeepNestedChange('technical', 'transmission', 'gearBoxType', e.target.value)} placeholder="Type" className={compactInputClass} />
                                                <input type="text" list="condition-options" value={formData.technical?.transmission?.gearBoxCondition || ''} onChange={e => handleDeepNestedChange('technical', 'transmission', 'gearBoxCondition', e.target.value)} placeholder="Condition" className={compactInputClass} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.1.2 Clutch</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="text" list="clutch-type-options" value={formData.technical?.transmission?.clutchType || ''} onChange={e => handleDeepNestedChange('technical', 'transmission', 'clutchType', e.target.value)} placeholder="Type" className={compactInputClass} />
                                                <input type="text" list="condition-options" value={formData.technical?.transmission?.clutchCondition || ''} onChange={e => handleDeepNestedChange('technical', 'transmission', 'clutchCondition', e.target.value)} placeholder="Condition" className={compactInputClass} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.1.3 Shafting</label>
                                            <input type="text" list="condition-options" value={formData.technical?.transmission?.shafting || ''} onChange={e => handleDeepNestedChange('technical', 'transmission', 'shafting', e.target.value)} className={compactInputClass} />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.1.4 Differential</label>
                                            <input type="text" list="condition-options" value={formData.technical?.transmission?.differential || ''} onChange={e => handleDeepNestedChange('technical', 'transmission', 'differential', e.target.value)} className={compactInputClass} />
                                        </div>
                                    </div>

                                    {/* Column 2: 5.2 Suspension & 5.3 Brakes */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.2 Suspension</h4>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.2.1 Front Suspension</label>
                                            <input type="text" list="condition-options" value={formData.technical?.suspension?.front || ''} onChange={e => handleDeepNestedChange('technical', 'suspension', 'front', e.target.value)} className={compactInputClass} />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.2.2 Rear Suspension</label>
                                            <input type="text" list="condition-options" value={formData.technical?.suspension?.rear || ''} onChange={e => handleDeepNestedChange('technical', 'suspension', 'rear', e.target.value)} className={compactInputClass} />
                                        </div>

                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5 pt-2">5.3 Brakes</h4>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.3.1 Foot Brakes</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="text" list="brake-type-options" value={formData.technical?.brakes?.footBrakesType || ''} onChange={e => handleDeepNestedChange('technical', 'brakes', 'footBrakesType', e.target.value)} placeholder="Type" className={compactInputClass} />
                                                <input type="text" list="condition-options" value={formData.technical?.brakes?.footBrakesCondition || ''} onChange={e => handleDeepNestedChange('technical', 'brakes', 'footBrakesCondition', e.target.value)} placeholder="Condition" className={compactInputClass} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.3.2 Parking Brakes</label>
                                            <input type="text" list="condition-options" value={formData.technical?.brakes?.parkingBrakes || ''} onChange={e => handleDeepNestedChange('technical', 'brakes', 'parkingBrakes', e.target.value)} className={compactInputClass} />
                                        </div>
                                    </div>

                                    {/* Column 3: 5.4 Steering, 5.5, 5.6 & 5.8 Engine */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.4 Steering & Structure</h4>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.4.1 Steering</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="text" list="steering-type-options" value={formData.technical?.steering?.steeringType || ''} onChange={e => handleDeepNestedChange('technical', 'steering', 'steeringType', e.target.value)} placeholder="Type" className={compactInputClass} />
                                                <input type="text" list="condition-options" value={formData.technical?.steering?.steeringCondition || ''} onChange={e => handleDeepNestedChange('technical', 'steering', 'steeringCondition', e.target.value)} placeholder="Condition" className={compactInputClass} />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.5 Chassis</label>
                                                <input type="text" list="condition-options" value={formData.technical?.chassisCondition || ''} onChange={e => handleNestedChange('technical', 'chassisCondition', e.target.value)} className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.6 Body</label>
                                                <input type="text" list="condition-options" value={formData.technical?.bodyCondition || ''} onChange={e => handleNestedChange('technical', 'bodyCondition', e.target.value)} className={compactInputClass} />
                                            </div>
                                        </div>

                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5 pt-2">5.8 Engine Condition</h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.8.1 Condition</label>
                                                <input type="text" list="condition-options" value={formData.technical?.engine?.condition || ''} onChange={e => handleDeepNestedChange('technical', 'engine', 'condition', e.target.value)} placeholder="Condition" className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.8.2 Status</label>
                                                <input type="text" list="engine-status-options" value={formData.technical?.engine?.status || ''} onChange={e => handleDeepNestedChange('technical', 'engine', 'status', e.target.value)} placeholder="Status" className={compactInputClass} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 5.9 Tyres */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                    <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.9 Tyres (Size & Wear %)</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        {['front', 'rear', 'spare'].map((pos) => (
                                            <div key={pos}>
                                                <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                                                    {pos === 'spare' ? 'Spare Tyre' : `${pos} Tyres`}
                                                </label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={formData.technical?.tyres?.[pos]?.size || ''}
                                                        onChange={e => handleTyreChange(pos, 'size', e.target.value)}
                                                        className={compactInputClass}
                                                        placeholder="Size"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={formData.technical?.tyres?.[pos]?.conditionPercent || ''}
                                                        onChange={e => handleTyreChange(pos, 'conditionPercent', e.target.value)}
                                                        className={compactInputClass}
                                                        placeholder="Wear %"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Wheels</label>
                                            <input type="text" list="wheels-options" value={formData.technical?.tyres?.wheels || ''} onChange={e => handleDeepNestedChange('technical', 'tyres', 'wheels', e.target.value)} className={compactInputClass} />
                                        </div>
                                    </div>
                                </div>

                                {/* 4.7 Electrical System */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                    <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">4.7 Electrical System</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                                        {['starter', 'wipers', 'horn', 'lights', 'meters', 'alternator'].map(elem => (
                                            <div key={elem}>
                                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">{elem}</label>
                                                <input type="text" list="functioning-options" value={formData.technical?.electricalSystem?.[elem] || ''} onChange={e => handleDeepNestedChange('technical', 'electricalSystem', elem, e.target.value)} className={compactInputClass} />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 5.13 Options (Dedicated Full-Width Card) */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                    <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.13 Options & Accessories</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.13.1 Power Shutter</label>
                                            <input type="text" list="option-status-options" value={formData.technical?.options?.powerShutter || ''} onChange={e => handleDeepNestedChange('technical', 'options', 'powerShutter', e.target.value)} placeholder="Available / Working / N/A" className={compactInputClass} />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.13.2 Power Mirrors</label>
                                            <input type="text" list="option-status-options" value={formData.technical?.options?.powerMirrors || ''} onChange={e => handleDeepNestedChange('technical', 'options', 'powerMirrors', e.target.value)} placeholder="Available / Retractable / N/A" className={compactInputClass} />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.13.3 Air Conditioner</label>
                                            <input type="text" list="ac-type-options" value={formData.technical?.options?.airConditioner || ''} onChange={e => handleDeepNestedChange('technical', 'options', 'airConditioner', e.target.value)} placeholder="Single / Dual / Central" className={compactInputClass} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-600 block mb-1">5.13.4 Special Features</label>
                                        <textarea
                                            rows="2"
                                            value={formData.technical?.options?.specialFeatures || ''}
                                            onChange={e => handleDeepNestedChange('technical', 'options', 'specialFeatures', e.target.value)}
                                            placeholder="Sunroof, ABS, Airbags, Reverse Camera, Cruise Control, Alloy Wheels..."
                                            className={compactInputClass}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 3: ROAD TEST & VALUES */}
                        {activeTab === 'evaluationTab2' && (
                            <div className="bg-white p-6 rounded-b-2xl border-2 border-t-0 border-slate-300 shadow-xs space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* 2.0 Road Test */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">2.0 Road Test</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">Road Test Done On</label>
                                                <input type="text" list="yes-no-options" value={formData.evaluationTab2?.roadTest?.doneOn || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'roadTest', 'doneOn', e.target.value)} className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">2.1 Avg Fuel Consumption</label>
                                                <input type="text" value={formData.evaluationTab2?.roadTest?.averageFuelConsumption || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'roadTest', 'averageFuelConsumption', e.target.value)} className={compactInputClass} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 5.12 Maintenance */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.12 Maintenance</h4>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">Mechanical</label>
                                                <input type="text" list="condition-options" value={formData.evaluationTab2?.maintenance?.mechanical || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'maintenance', 'mechanical', e.target.value)} className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">Body</label>
                                                <input type="text" list="condition-options" value={formData.evaluationTab2?.maintenance?.body || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'maintenance', 'body', e.target.value)} className={compactInputClass} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">Internal Trim</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="text" list="trim-type-options" value={formData.evaluationTab2?.maintenance?.internalTrimType || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'maintenance', 'internalTrimType', e.target.value)} placeholder="Type / Material" className={compactInputClass} />
                                                <input type="text" list="condition-options" value={formData.evaluationTab2?.maintenance?.internalTrim || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'maintenance', 'internalTrim', e.target.value)} placeholder="Condition" className={compactInputClass} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 5.10 Major Repairs */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.10 Major Repairs</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.10.1 Needed within Year</label>
                                                <input type="text" list="yes-no-options" value={formData.technical?.majorRepairs?.neededWithinYear || ''} onChange={e => handleDeepNestedChange('technical', 'majorRepairs', 'neededWithinYear', e.target.value)} placeholder="Yes / No / Details" className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.10.2 Body Part Replaced</label>
                                                <input type="text" list="yes-no-options" value={formData.technical?.majorRepairs?.bodyPartReplaced || ''} onChange={e => handleDeepNestedChange('technical', 'majorRepairs', 'bodyPartReplaced', e.target.value)} placeholder="Yes / No / Specify Part" className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.10.3 Accident</label>
                                                <input type="text" list="yes-no-options" value={formData.technical?.majorRepairs?.accident || ''} onChange={e => handleDeepNestedChange('technical', 'majorRepairs', 'accident', e.target.value)} placeholder="Yes / No / Minor / Major" className={compactInputClass} />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-slate-600 block mb-1">5.10.4 Write Off by Insurance</label>
                                                <input type="text" list="yes-no-options" value={formData.technical?.majorRepairs?.writeOffByInsurance || ''} onChange={e => handleDeepNestedChange('technical', 'majorRepairs', 'writeOffByInsurance', e.target.value)} placeholder="Yes / No" className={compactInputClass} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">5.10.5 Comments</label>
                                            <textarea rows="2" value={formData.technical?.majorRepairs?.comments || ''} onChange={e => handleDeepNestedChange('technical', 'majorRepairs', 'comments', e.target.value)} placeholder="Additional repair notes or remarks..." className={compactInputClass} />
                                        </div>
                                    </div>

                                    {/* 5.11 Compliance with Environment Regulations */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                        <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">5.11 Compliance with Environment Regulations</h4>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">Compliance Status</label>
                                            <input type="text" list="compliance-options" value={formData.technical?.environmentCompliance?.status || ''} onChange={e => handleDeepNestedChange('technical', 'environmentCompliance', 'status', e.target.value)} placeholder="Complied / Not Complied / Exempt" className={compactInputClass} />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-bold text-slate-600 block mb-1">Comments</label>
                                            <textarea rows="4" value={formData.technical?.environmentCompliance?.comments || ''} onChange={e => handleDeepNestedChange('technical', 'environmentCompliance', 'comments', e.target.value)} placeholder="Emission test details, catalytic converter status, or remarks..." className={compactInputClass} />
                                        </div>
                                    </div>
                                </div>

                                {/* Body & Structure */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                    <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">Body & Structure</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">Doors</label><input type="text" value={formData.evaluationTab2?.doors || ''} onChange={e => handleNestedChange('evaluationTab2', 'doors', e.target.value)} className={compactInputClass} /></div>
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">Roof Type</label><input type="text" list="roof-type-options" value={formData.evaluationTab2?.roofType || ''} onChange={e => handleNestedChange('evaluationTab2', 'roofType', e.target.value)} className={compactInputClass} /></div>
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">Body Type</label><input type="text" list="body-type-options" value={formData.evaluationTab2?.bodyType || ''} onChange={e => handleNestedChange('evaluationTab2', 'bodyType', e.target.value)} className={compactInputClass} /></div>
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">General Condition</label><input type="text" list="condition-options" value={formData.evaluationTab2?.generalCondition || ''} onChange={e => handleNestedChange('evaluationTab2', 'generalCondition', e.target.value)} className={compactInputClass} /></div>
                                    </div>
                                </div>

                                {/* 4.0 Availability of Spares */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                                    <h4 className="text-xs font-black uppercase text-slate-900 border-b border-slate-200 pb-1.5">4.0 Availability of Spares</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">Body Parts</label><input type="text" list="availability-options" value={formData.evaluationTab2?.availabilityOfSpares?.bodyParts || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'availabilityOfSpares', 'bodyParts', e.target.value)} className={compactInputClass} /></div>
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">Engine Parts</label><input type="text" list="availability-options" value={formData.evaluationTab2?.availabilityOfSpares?.engineParts || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'availabilityOfSpares', 'engineParts', e.target.value)} className={compactInputClass} /></div>
                                        <div><label className="text-[11px] font-bold text-slate-600 block mb-1">Accessories</label><input type="text" list="availability-options" value={formData.evaluationTab2?.availabilityOfSpares?.accessories || ''} onChange={e => handleDeepNestedChange('evaluationTab2', 'availabilityOfSpares', 'accessories', e.target.value)} className={compactInputClass} /></div>
                                    </div>
                                </div>

                                {/* 7.0 & 8.0 Commercial Valuation Figures */}
                                <div className="bg-amber-50/70 p-6 rounded-2xl border-2 border-amber-300 space-y-4">
                                    <h4 className="text-sm font-black uppercase text-amber-950 flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-amber-800" /> 7.0 & 8.0 Commercial Valuation Figures (LKR)
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-xs font-black text-amber-900 uppercase block mb-1">
                                                7.0 Market Value (LKR) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.evaluationTab2?.marketValue ?? ''}
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    const numValue = val === '' ? '' : Number(val);
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        evaluationTab2: {
                                                            ...prev.evaluationTab2,
                                                            marketValue: numValue,
                                                            marketValueWords: convertNumberToWords(numValue)
                                                        }
                                                    }));
                                                    if (validationErrors['evaluationTab2.marketValue']) {
                                                        setValidationErrors(prev => {
                                                            const u = { ...prev };
                                                            delete u['evaluationTab2.marketValue'];
                                                            return u;
                                                        });
                                                    }
                                                }}
                                                className={`w-full p-3 border-2 bg-white rounded-xl text-base font-black text-slate-950 outline-none transition-colors ${validationErrors['evaluationTab2.marketValue']
                                                    ? 'border-red-500 ring-2 ring-red-200'
                                                    : 'border-amber-400 focus:border-amber-600'
                                                    }`}
                                            />
                                            {validationErrors['evaluationTab2.marketValue'] && (
                                                <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['evaluationTab2.marketValue']}</p>
                                            )}
                                            <input
                                                type="text"
                                                placeholder="Market Value in Words"
                                                value={formData.evaluationTab2?.marketValueWords || ''}
                                                onChange={e => handleNestedChange('evaluationTab2', 'marketValueWords', e.target.value.toUpperCase())}
                                                className="w-full p-2 mt-2 border border-amber-300 bg-white/80 rounded-lg text-xs font-bold uppercase"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-xs font-black text-amber-900 uppercase block mb-1">
                                                8.0 Forced Sale Value (LKR) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.evaluationTab2?.forcedSaleValue ?? ''}
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    const numValue = val === '' ? '' : Number(val);
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        evaluationTab2: {
                                                            ...prev.evaluationTab2,
                                                            forcedSaleValue: numValue,
                                                            forcedSaleValueWords: convertNumberToWords(numValue)
                                                        }
                                                    }));
                                                    if (validationErrors['evaluationTab2.forcedSaleValue']) {
                                                        setValidationErrors(prev => {
                                                            const u = { ...prev };
                                                            delete u['evaluationTab2.forcedSaleValue'];
                                                            return u;
                                                        });
                                                    }
                                                }}
                                                className={`w-full p-3 border-2 bg-white rounded-xl text-base font-black text-slate-950 outline-none transition-colors ${validationErrors['evaluationTab2.forcedSaleValue']
                                                    ? 'border-red-500 ring-2 ring-red-200'
                                                    : 'border-amber-400 focus:border-amber-600'
                                                    }`}
                                            />
                                            {validationErrors['evaluationTab2.forcedSaleValue'] && (
                                                <p className="text-[10px] text-red-600 font-bold mt-1">{validationErrors['evaluationTab2.forcedSaleValue']}</p>
                                            )}
                                            <input
                                                type="text"
                                                placeholder="Forced Sale Value in Words"
                                                value={formData.evaluationTab2?.forcedSaleValueWords || ''}
                                                onChange={e => handleNestedChange('evaluationTab2', 'forcedSaleValueWords', e.target.value.toUpperCase())}
                                                className="w-full p-2 mt-2 border border-amber-300 bg-white/80 rounded-lg text-xs font-bold uppercase"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 4: PHOTOS */}
                        {activeTab === 'photos' && (
                            <div className="bg-white p-6 rounded-b-2xl border-2 border-t-0 border-slate-300 shadow-xs space-y-6">
                                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Photo Documentation</h3>
                                    {uploadingSlot && (
                                        <span className="text-xs font-black text-[#BC0202] animate-pulse flex items-center gap-1.5">
                                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Uploading photo...
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {[
                                        { label: 'Chassis Number Engraving', src: formData.photos?.chassisNoPhoto, ref: chassisInputRef, type: 'chassisNoPhoto', idx: null },
                                        { label: 'Engine Number Engraving', src: formData.photos?.engineNoPhoto, ref: engineInputRef, type: 'engineNoPhoto', idx: null },
                                        { label: 'Vehicle Photo 1 (Front / Side)', src: formData.photos?.vehiclePhotos?.[0], ref: vehicleFrontInputRef, type: 'vehiclePhotos', idx: 0 },
                                        { label: 'Vehicle Photo 2 (Rear / Side)', src: formData.photos?.vehiclePhotos?.[1], ref: vehicleRearInputRef, type: 'vehiclePhotos', idx: 1 }
                                    ].map((slot) => {
                                        const isUploadingThis = uploadingSlot === (slot.idx !== null ? `${slot.type}-${slot.idx}` : slot.type);
                                        return (
                                            <div key={slot.label} className="space-y-2">
                                                <span className="text-xs font-black uppercase text-slate-700 block">{slot.label}</span>
                                                <div
                                                    onClick={() => slot.ref.current?.click()}
                                                    className="h-64 border-2 border-dashed border-slate-300 hover:border-slate-800 rounded-2xl flex flex-col items-center justify-center p-3 cursor-pointer relative overflow-hidden bg-slate-50 group transition-colors"
                                                >
                                                    {slot.src ? (
                                                        <>
                                                            <img src={slot.src} alt={slot.label} className="w-full h-full object-contain rounded-xl" />
                                                            <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                <span className="bg-white text-slate-900 px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow">
                                                                    <Camera className="w-4 h-4" /> Replace Photo
                                                                </span>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="text-center text-slate-400 space-y-1.5">
                                                            <Camera className="w-8 h-8 mx-auto text-slate-400 group-hover:text-slate-700 transition-colors" />
                                                            <p className="text-xs font-bold text-slate-600">
                                                                {isUploadingThis ? 'Uploading...' : 'Click to upload image'}
                                                            </p>
                                                        </div>
                                                    )}
                                                    <input
                                                        ref={slot.ref}
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={e => handlePhotoUpload(e, slot.type, slot.idx)}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* PRINT PREVIEW UI */}
            <ValuationPrintView data={formData} />
        </>
    );
};

export default ValuationWorkspace;