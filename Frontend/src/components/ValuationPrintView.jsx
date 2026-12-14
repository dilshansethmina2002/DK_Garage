import React from 'react';
import letterheadBg from '../assets/letterhead-template.jpg';

const ValuationPrintView = ({ data }) => {
  if (!data) return null;

  const formatDate = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    return Number.isNaN(d.getTime()) ? String(dateVal) : d.toLocaleDateString();
  };

  const DottedRow = ({ label, value, labelWidth = "w-40" }) => (
    <div className="flex items-end mb-[1px] text-[11px]">
      <span className={`${labelWidth} shrink-0`}>{label}</span>
      <span className="mx-1">:</span>
      <span className="border-b border-dotted border-black/40 flex-grow min-h-[14px] leading-tight font-bold">
        {value || ''}
      </span>
    </div>
  );

  // Aligned 3-column row for Section 5.0 so conditions (Good/Fair) line up on the right
  const TechRow = ({ label, type, condition, indent = true, boldLabel = false, showColon = true }) => (
    <div className="flex items-end mb-[1px] text-[11px]">
      <span className={`w-36 shrink-0 ${indent ? 'pl-2' : ''} ${boldLabel ? 'font-bold' : ''}`}>
        {label}
      </span>
      <span className="w-3 shrink-0 text-center">{showColon ? ':' : ''}</span>
      <span
        className={`w-24 shrink-0 mr-3 min-h-[14px] leading-tight font-bold ${type !== undefined ? 'border-b border-dotted border-black/40' : ''
          }`}
      >
        {type || ''}
      </span>
      <span className="border-b border-dotted border-black/40 flex-grow min-h-[14px] leading-tight font-bold">
        {condition || ''}
      </span>
    </div>
  );

  // Resolved values with backward-compatible fallbacks
  const steeringType = data.technical?.steering?.steeringType || data.technical?.steering?.type || '';
  const steeringCondition = data.technical?.steering?.steeringCondition || data.technical?.steering?.condition || '';

  const majorRepairs = {
    neededWithinYear: data.technical?.majorRepairs?.neededWithinYear || data.evaluationTab2?.majorRepairs?.neededWithinYear || '',
    bodyPartReplaced: data.technical?.majorRepairs?.bodyPartReplaced || data.evaluationTab2?.majorRepairs?.bodyPartReplaced || data.evaluationTab2?.majorRepairs?.bodyPartsReplaced || '',
    accident: data.technical?.majorRepairs?.accident || data.evaluationTab2?.majorRepairs?.accident || data.evaluationTab2?.majorRepairs?.accidents || '',
    writeOffByInsurance: data.technical?.majorRepairs?.writeOffByInsurance || data.evaluationTab2?.majorRepairs?.writeOffByInsurance || data.evaluationTab2?.majorRepairs?.writeOffByInsurers || '',
    comments: data.technical?.majorRepairs?.comments || data.evaluationTab2?.majorRepairs?.comments || ''
  };

  const envComplianceStatus =
    data.technical?.environmentCompliance?.status ||
    data.evaluationTab2?.complianceWithEnvRegulations ||
    '';
  const envComplianceComments =
    data.technical?.environmentCompliance?.comments ||
    data.evaluationTab2?.comments ||
    '';

  const powerShutterVal =
    data.technical?.options?.powerShutter ||
    data.technical?.options?.powerShutters ||
    '';
  const specialFeaturesVal =
    data.technical?.options?.specialFeatures ||
    data.technical?.specialFeatures ||
    '';

  return (
    <div className="hidden print:block print:absolute print:top-0 print:left-0 print:w-full print:bg-white print:z-[9999] text-black font-sans mx-auto bg-white">
      <style type="text/css" media="print">
        {`
          @page { size: A4 portrait; margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; padding: 0; background: white; }
        `}
      </style>

      {/* ======================= PAGE 1 ======================= */}
      <div
        className="relative flex flex-col box-border overflow-hidden print:page-break-after-always bg-white"
        style={{ width: '210mm', height: '297mm', margin: '0 auto' }}
      >
        <img
          src={letterheadBg}
          alt="Letterhead Background"
          className="absolute top-0 left-0 w-full h-full object-cover z-0 opacity-100"
        />

        <div className="px-6 pb-2 relative z-10 flex flex-col h-full" style={{ paddingTop: '56mm' }}>
          <h3 className="text-center text-[13px] font-bold underline mb-1.5">VEHICLE INSPECTION AND VALUATION REPORT</h3>

          {/* Meta Details */}
          <div className="flex justify-between text-[11px] font-bold mb-1.5 px-1">
            <div className="flex gap-2"><span className="w-16">Serial No</span><span>: {data.serialNo}</span></div>
            <div className="flex gap-2"><span className="w-16">Report No</span><span>: {data.reportNo}</span></div>
            <div className="flex gap-2"><span className="w-10">Date</span><span>: {formatDate(data.inspectionDate)}</span></div>
          </div>

          <div className="mb-1.5">
            <DottedRow label="Contact person" value={data.contactPerson} labelWidth="w-32" />
            <DottedRow label="Opinion Provided to" value={data.opinionProvidedTo} labelWidth="w-32" />
            <div className="flex justify-between pl-6 mt-0.5">
              <div className="w-1/2">
                <DottedRow
                  label="a Date and time of inspection"
                  value={`${formatDate(data.inspectionDate)} ${data.inspectionTime || ''}`.trim()}
                  labelWidth="w-44"
                />
              </div>
            </div>
            <div className="flex justify-between pl-6">
              <div className="w-1/2"><DottedRow label="b Place of inspection" value={data.placeOfInspection} labelWidth="w-44" /></div>
            </div>
          </div>

          {/* 1.0 Vehicle Identification */}
          <h4 className="text-[12px] font-bold mb-1 uppercase">1.0 VEHICLE IDENTIFICATION DETAILS</h4>
          <div className="grid grid-cols-2 gap-x-4 text-[11px]">
            <div>
              <p className="font-bold underline text-center mb-0.5">As per Inspection</p>
              <DottedRow label="1.1 Registration No" value={data.identification?.registrationNo} />
              <DottedRow label="1.2 Make" value={data.identification?.make} />
              <DottedRow label="1.3 Model" value={data.identification?.model} />
              <DottedRow label="1.4 Chassis No" value={data.identification?.chassisNo} />
              <DottedRow label="1.5 Engine No" value={data.identification?.engineNo} />
              <DottedRow label="1.6 Classification" value={data.identification?.classification} />
              <DottedRow label="1.7 Country of Origin" value={data.identification?.countryOfOrigin} />
              <DottedRow label="1.8 Country of used" value={data.identification?.countryOfUsed} />
              <DottedRow label="1.9 Year of Manufacture" value={data.identification?.yearOfManufacture} />
              <DottedRow label="1.10 Date of Registration" value={data.identification?.dateOfRegistration} />
              <DottedRow label="1.11 Length" value={data.identification?.length} />
              <DottedRow label="1.12 Fuel System" value={data.identification?.fuelSystem} />
              <DottedRow label="1.13 Unladen Weight" value={data.identification?.unladenWeight} />
              <DottedRow label="1.14 Gross Weight" value={data.identification?.grossWeight} />
              <DottedRow label="1.26 Previous Owners" value={data.identification?.previousOwners} />
              <DottedRow label="1.27 Importer" value={data.identification?.importer} />
              <DottedRow label="1.28 Current Owner" value={data.identification?.currentOwner} />
              <DottedRow label="1.29 Extra options" value={data.identification?.extraOptions} />
            </div>
            <div>
              <p className="font-bold underline text-center mb-0.5">As per Inspection</p>
              <DottedRow label="1.15 Type of fuel" value={data.identification?.typeOfFuel} />
              <DottedRow label="1.16 If converted date & type" value={data.convertedDateType} />
              <DottedRow label="1.17 Switch key no" value={data.identification?.switchKeyNo} />
              <div className="h-2"></div>
              <DottedRow label="1.18 Meter reading" value={data.identification?.meterReading} />
              <DottedRow label="1.19 Date of import" value={data.identification?.dateOfImport} />
              <DottedRow label="1.20 Date of clearing" value={data.identification?.dateOfClearing} />
              <DottedRow label="1.21 Colour" value={data.identification?.colour} />
              <DottedRow label="1.22 Just Low" value={data.identification?.justLow} />
              <DottedRow label="1.23 Seating capacity" value={data.identification?.seatingCapacity} />
              <DottedRow label="1.24 4 x 4 wheel drive" value={data.identification?.fourWheelDrive} />
              <DottedRow label="1.25 Engine Capacity" value={data.identification?.engineCapacity} />
            </div>
          </div>

          <div className="mt-1 text-[11px]">
            <div className="flex gap-2">
              <div className="w-1/2"><DottedRow label="1.30 Compliance of above (1.0-1.25) with CR" value={data.identification?.complianceWithCR} labelWidth="w-56" /></div>
              <div className="w-1/2"><DottedRow label="If No - Comments" value={data.identification?.complianceComments} labelWidth="w-24" /></div>
            </div>
            <div className="flex gap-2">
              <div className="w-1/2"><DottedRow label={<span className="font-bold">2.0 Road Test Done on</span>} value={data.evaluationTab2?.roadTest?.doneOn} labelWidth="w-56" /></div>
              <div className="w-1/2"><DottedRow label="Not Done because" value={data.evaluationTab2?.roadTest?.notDoneBecause} labelWidth="w-24" /></div>
            </div>
            <div className="flex gap-2">
              <div className="w-1/2"><DottedRow label="2.1 Average Fuel Consumption per litre" value={data.evaluationTab2?.roadTest?.averageFuelConsumption} labelWidth="w-56" /></div>
              <div className="w-1/2"><DottedRow label="3.0 Impact on Gov Policies" value={data.evaluationTab2?.impactOnGovPolicies} labelWidth="w-40" /></div>
            </div>

            <div className="flex gap-4 mt-1 font-bold">
              <span className="w-32">4.0 Availability of spares</span>
              <span>Body Parts : {data.evaluationTab2?.availabilityOfSpares?.bodyParts}</span>
              <span className="ml-2">Engine Parts : {data.evaluationTab2?.availabilityOfSpares?.engineParts}</span>
              <span className="ml-2">Accessories : {data.evaluationTab2?.availabilityOfSpares?.accessories}</span>
            </div>
          </div>

          <div className="mt-0 pt-0 pb-0">
  <div className="flex gap-3 mb-1.5">
    <div className="w-1/2">
      <p className="text-[11px] font-bold mb-0.5">Chassis No</p>
      <div className="w-full h-[12mm] border-[1.5px] border-gray-300 bg-white overflow-hidden">
        {data.photos?.chassisNoPhoto ? (
          <img src={data.photos.chassisNoPhoto} className="w-full h-full object-fill" alt="Chassis No" />
        ) : null}
      </div>
    </div>
    <div className="w-1/2">
      <p className="text-[11px] font-bold mb-0.5">Engine No</p>
      <div className="w-full h-[12mm] border-[1.5px] border-gray-300 bg-white overflow-hidden">
        {data.photos?.engineNoPhoto ? (
          <img src={data.photos.engineNoPhoto} className="w-full h-full object-fill" alt="Engine No" />
        ) : null}
      </div>
    </div>
  </div>

  <div className="flex gap-3">
    <div className="w-1/2 h-[64mm] border-[1.5px] border-gray-300 bg-white overflow-hidden">
      {data.photos?.vehiclePhotos?.[0] ? (
        <img src={data.photos.vehiclePhotos[0]} className="w-full h-full object-fill" alt="Vehicle Front" />
      ) : null}
    </div>
    <div className="w-1/2 h-[64mm] border-[1.5px] border-gray-300 bg-white overflow-hidden">
      {data.photos?.vehiclePhotos?.[1] ? (
        <img src={data.photos.vehiclePhotos[1]} className="w-full h-full object-fill" alt="Vehicle Rear" />
      ) : null}
    </div>
  </div>
</div>


            <div className="flex gap-3">
              <div className="w-1/2 h-[64mm] border-[1.5px] border-gray-300 bg-white overflow-hidden">
                {data.photos?.vehiclePhotos?.[0] ? (
                  <img src={data.photos.vehiclePhotos[0]} className="w-full h-full object-fill" alt="Vehicle Front" />
                ) : null}
              </div>
              <div className="w-1/2 h-[64mm] border-[1.5px] border-gray-300 bg-white overflow-hidden">
                {data.photos?.vehiclePhotos?.[1] ? (
                  <img src={data.photos.vehiclePhotos[1]} className="w-full h-full object-fill" alt="Vehicle Rear" />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ======================= PAGE 2 ======================= */}
      <div
        className="relative flex flex-col bg-white box-border overflow-hidden px-6 pt-4 pb-3 print:page-break-after-always"
        style={{ width: '210mm', height: '297mm', margin: '0 auto' }}
      >
        <h4 className="text-[12px] font-bold mb-1 uppercase">5.0 TECHNICAL EVALUATION</h4>

        <div className="grid grid-cols-2 gap-x-6 text-[11px] pl-1">
          <div>
            <h5 className="font-bold">5.1 Transmission</h5>
            <TechRow label="5.1.1 Gear box" type={data.technical?.transmission?.gearBoxType} condition={data.technical?.transmission?.gearBoxCondition} />
            <TechRow label="5.1.2 Clutch" type={data.technical?.transmission?.clutchType} condition={data.technical?.transmission?.clutchCondition} />
            <TechRow label="5.1.3 Shafting" condition={data.technical?.transmission?.shafting} />
            <TechRow label="5.1.4 Differential" condition={data.technical?.transmission?.differential} />
            <TechRow label="5.1.5 Gear selection" condition={data.technical?.transmission?.gearSelection} />

            <h5 className="font-bold mt-1">5.2 Suspension</h5>
            <TechRow label="5.2.1 Front" condition={data.technical?.suspension?.front} />
            <TechRow label="5.2.2 Rear" condition={data.technical?.suspension?.rear} />

            <h5 className="font-bold mt-1">5.3 Brakes</h5>
            <TechRow label="5.3.1 Foot Brakes" type={data.technical?.brakes?.footBrakesType} condition={data.technical?.brakes?.footBrakesCondition} />
            <TechRow label="5.3.2 Parking Brakes" condition={data.technical?.brakes?.parkingBrakes} showColon={false} />

            <div className="mt-1">
              <TechRow label="5.4 Steering" type={steeringType} condition={steeringCondition} indent={false} boldLabel />
              <TechRow label="5.5 Chassis Condition" condition={data.technical?.chassisCondition} indent={false} boldLabel showColon={false} />
              <TechRow label="5.6 Body Condition" condition={data.technical?.bodyCondition} indent={false} boldLabel showColon={false} />
            </div>

            <h5 className="font-bold mt-1">5.8 Engine</h5>
            <TechRow label="5.8.1 Condition" condition={data.technical?.engine?.condition} />
            <div className="pl-2 flex text-[10px] items-end gap-1 mt-0.5">
              <span className="w-16">5.8.2 Status :</span>
              <span className="border-b border-dotted border-black/40 flex-grow text-center font-bold">{data.technical?.engine?.status}</span>
              <span>Overhaul:</span>
              <span className="border-b border-dotted border-black/40 w-12 text-center font-bold">{data.technical?.engine?.overhaulDoneOn}</span>
              <span>Replaced:</span>
              <span className="border-b border-dotted border-black/40 w-12 text-center font-bold">{data.technical?.engine?.replacedOn}</span>
            </div>

            <h5 className="font-bold mt-1">5.9 Tyres</h5>
            <div className="pl-6 flex font-bold justify-between text-[10px] mb-0.5 pr-8">
              <span>Size</span>
              <span>Wheels : {data.technical?.tyres?.wheels || 'Normal'}</span>
              <span>Wear %</span>
            </div>
            <div className="pl-2">
              <div className="flex justify-between pr-8">
                <DottedRow label="5.9.1 Front" value={data.technical?.tyres?.front?.size} labelWidth="w-16" />
                <span className="border-b border-dotted border-black/40 w-10 text-center font-bold">{data.technical?.tyres?.front?.conditionPercent}</span>
              </div>
              <div className="flex justify-between pr-8">
                <DottedRow label="5.9.2 Rear" value={data.technical?.tyres?.rear?.size} labelWidth="w-16" />
                <span className="border-b border-dotted border-black/40 w-10 text-center font-bold">{data.technical?.tyres?.rear?.conditionPercent}</span>
              </div>
              <div className="flex justify-between pr-8">
                <DottedRow label="5.9.3 Spare" value={data.technical?.tyres?.spare?.size} labelWidth="w-16" />
                <span className="border-b border-dotted border-black/40 w-10 text-center font-bold">{data.technical?.tyres?.spare?.conditionPercent}</span>
              </div>
            </div>
          </div>

          <div>
            <h5 className="font-bold">5.7 Electrical System</h5>
            <div className="pl-2">
              <DottedRow label="5.7.1 S/Starter" value={data.technical?.electricalSystem?.starter} labelWidth="w-28" />
              <DottedRow label="5.7.2 Wipers" value={data.technical?.electricalSystem?.wipers} labelWidth="w-28" />
              <DottedRow label="5.7.3 Horn" value={data.technical?.electricalSystem?.horn} labelWidth="w-28" />
              <DottedRow label="5.7.4 Lights" value={data.technical?.electricalSystem?.lights} labelWidth="w-28" />
              <DottedRow label="5.7.5 Meters" value={data.technical?.electricalSystem?.meters} labelWidth="w-28" />
              <DottedRow label="5.7.6 Alternator" value={data.technical?.electricalSystem?.alternator} labelWidth="w-28" />
            </div>

            <div className="border border-black p-1.5 mt-4 w-56 ml-auto bg-gray-50/50">
              <div className="flex font-bold"><span className="w-20">Reg No</span><span className="flex-grow border-b border-dotted border-black/40 px-1">{data.identification?.registrationNo}</span></div>
              <div className="flex font-bold mt-1"><span className="w-20">Chassis No</span><span className="flex-grow border-b border-dotted border-black/40 px-1">{data.identification?.chassisNo}</span></div>
            </div>
          </div>
        </div>

        <div className="text-[11px] pl-1 mt-1">
          <h5 className="font-bold">5.10 Major Repairs</h5>
          <div className="pl-2">
            <DottedRow label="5.10.1 Needed within a year" value={majorRepairs.neededWithinYear} labelWidth="w-44" />
            <DottedRow label="5.10.2 Body part replaced" value={majorRepairs.bodyPartReplaced} labelWidth="w-44" />
            <DottedRow label="5.10.3 Accident" value={majorRepairs.accident} labelWidth="w-44" />
            <DottedRow label="5.10.4 Write off by insurance" value={majorRepairs.writeOffByInsurance} labelWidth="w-44" />
            <DottedRow label="5.10.5 Comments" value={majorRepairs.comments} labelWidth="w-44" />
          </div>

          <div className="mt-1">
            <DottedRow
              label={<span className="font-bold">5.11 Compliance with environment regulations</span>}
              value={envComplianceStatus}
              labelWidth="w-64"
            />
          </div>
          <div className="pl-2">
            <DottedRow label="Comments" value={envComplianceComments} labelWidth="w-44" />
          </div>

          <h5 className="font-bold mt-1">5.12 Maintenance</h5>
          <div className="pl-2">
            <TechRow
              label="5.12.1 Mechanical"
              condition={data.evaluationTab2?.maintenance?.mechanical}
              indent={false}
            />
            <TechRow
              label="5.12.2 Body"
              condition={data.evaluationTab2?.maintenance?.body}
              indent={false}
            />
            <TechRow
              label="5.12.3 Internal trim"
              type={data.evaluationTab2?.maintenance?.internalTrimType}
              condition={data.evaluationTab2?.maintenance?.internalTrim}
              indent={false}
            />
          </div>

          <h5 className="font-bold mt-1">5.13 Options</h5>
          <div className="pl-2">
            <DottedRow label="5.13.1 Power Shutter" value={powerShutterVal} labelWidth="w-48" />
            <DottedRow label="5.13.2 Power Mirrors" value={data.technical?.options?.powerMirrors} labelWidth="w-48" />
            <DottedRow label="5.13.3 Air Conditioner (S/D/C)" value={data.technical?.options?.airConditioner} labelWidth="w-48" />
            <DottedRow label="5.13.4 Special Features" value={specialFeaturesVal} labelWidth="w-48" />
          </div>

          <div className="grid grid-cols-2 gap-6 mt-1 pl-1">
            <div>
              <DottedRow label={<span className="font-bold">5.14 Doors</span>} value={data.evaluationTab2?.doors} labelWidth="w-20" />
              <DottedRow label={<span className="font-bold">5.15 Roof Type</span>} value={data.evaluationTab2?.roofType} labelWidth="w-20" />
              <DottedRow label={<span className="font-bold">5.16 Body</span>} value={data.evaluationTab2?.bodyType} labelWidth="w-20" />
            </div>
            <div>
              <DottedRow label={<span className="font-bold">5.17 Condition</span>} value={data.evaluationTab2?.generalCondition} labelWidth="w-32" />
              <DottedRow label={<span className="font-bold">5.18 Batteries</span>} value={data.evaluationTab2?.batteries} labelWidth="w-32" />
              <DottedRow label={<span className="font-bold">5.19 Type of Vehicle</span>} value={data.identification?.classification} labelWidth="w-32" />
            </div>
          </div>
        </div>

        <div className="mt-1 pt-0 text-[11px]">
          <h5 className="font-bold">6.0 Declaration by supplier</h5>
          <p className="pl-2 mb-1 leading-tight">
            I hereby declare and affirm that I am the current owner of the vehicle details indicated in the section 1.0 that the information given concerning it is correct to the best of my knowledge.
          </p>

          <div className="flex justify-between pl-2 mb-1.5">
            <div className="w-48"><DottedRow label="Date" value="" labelWidth="w-10" /></div>
            <div className="w-56"><DottedRow label="Vendor" value="" labelWidth="w-12" /></div>
          </div>

          <div className="font-bold space-y-1 mb-0.5 bg-gray-200 p-1.5 border">
            <div className="flex items-end">
              <span className="w-36 shrink-0">7.0 Market Value : Rs.</span>
              <span className="w-24 text-right pr-2 border-b border-dotted border-black/40">
                {Number(data.evaluationTab2?.marketValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="ml-2 uppercase border-b border-dotted border-black/40 flex-grow">{data.evaluationTab2?.marketValueWords}</span>
            </div>
            <div className="flex items-end">
              <span className="w-36 shrink-0">8.0 Forced Value : Rs.</span>
              <span className="w-24 text-right pr-2 border-b border-dotted border-black/40">
                {Number(data.evaluationTab2?.forcedSaleValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="ml-2 uppercase border-b border-dotted border-black/40 flex-grow">{data.evaluationTab2?.forcedSaleValueWords}</span>
            </div>
          </div>
          <p className="text-center italic mb-2 text-[10px]">(The above prices inclusive of VAT)</p>

          <h5 className="font-bold">9.0 Declaration of valuer</h5>
          <p className="pl-2 mb-3 leading-tight">
            I hereby confirm that the information stated is correct as per inspections made by me and to the best of my knowledge. I also have given the above valuation after considering all relevant factors, which affect the value of the vehicle to the best of my expertise knowledge.
          </p>

          {/* Valuer Signature Area - Cleaned up to leave space for physical rubber seal and signature */}
          <div className="flex justify-between items-end px-6 font-bold text-center mt-6">
            <div className="w-40 border-t border-black pt-1">Signature of the Valuer</div>

            <div className="w-32">
              <p className="mb-0.5">{formatDate(data.inspectionDate)}</p>
              <div className="border-t border-black pt-1">Date</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValuationPrintView;