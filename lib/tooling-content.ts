/** Application guidance only. Model specifications remain in the reviewed catalogue data. */
export const solidCarbideGuide = {
  introduction: "Start a solid carbide end mill enquiry with the feature you need to machine. Our catalogue includes square, ball-nose and corner-radius geometries. Match the selected catalogue row to your drawing before discussing grade or coating.",
  geometries: [
    { title: "Square end mills", description: "For a square-end tool enquiry, show the floor, shoulder or slot on your drawing. Include the cutting diameter, corner requirement and depth of the feature." },
    { title: "Ball-nose end mills", description: "For a ball-nose tool enquiry, share the surface profile, required tool diameter and reach. Add the finish requirement and any areas with restricted access." },
    { title: "Corner-radius end mills", description: "For a corner-radius tool enquiry, specify both cutting diameter and corner radius. Keep the radius, cutting length and overall length tied to the same model reference." },
  ],
  checks: [
    { title: "Workpiece and operation", description: "State the material grade, its condition or hardness if known, and whether the task is roughing, finishing, slotting or profiling." },
    { title: "Dimensions and machine setup", description: "Send cutting diameter, cutting length, shank diameter and overall length. Add required reach, holder details and coolant setup; include flute count when specified." },
    { title: "Grade, coating and quantity", description: "Keep any catalogue grade or coating code with the model. If these are undecided, send the application details, quantity and delivery destination for review." },
  ],
  questions: [
    { question: "Which end mill shapes can I compare?", answer: "The listed end mill series include square, ball-nose and corner-radius tools. Start with the feature on your drawing, then compare the cutting diameter, cutting length, reach and corner requirement in the matching model table." },
    { question: "Which listed end mills are for aluminum?", answer: "AL series model rows are listed for aluminum machining. Open the exact AL series to compare its geometry, flute count and dimensions. Send your aluminum grade, operation and machine setup before confirming a tool." },
    { question: "How should I compare SD and SG end mills?", answer: "SD and SG are catalogue series references. Compare the exact model rows and drawings; the prefix alone does not establish a coating, hardness limit or cutting speed. Send your workpiece grade and machining conditions for a recommendation." },
    { question: "Does the product photo show my exact tool size?", answer: "The photo identifies a series. Use the selected model row for cutting diameter, cutting length, shank diameter and overall length, and check the corner radius where listed. A similar photo does not confirm the same specification." },
    { question: "Where can I check grade, coating and cutting parameters?", answer: "Start with the linked catalogue and the exact model reference. If a grade, coating or cutting parameter is not specified, ask us to confirm it against your workpiece, operation, holder and coolant setup. Unlisted values are not implied by the image or series code." },
    { question: "Can I enquire without a model number?", answer: "Yes. Describe the feature you need to machine and its dimensions, or email a drawing. Add the workpiece material and quantity if known. We will review the application before confirming a model, price or lead time." },
  ],
};

export const toolingApplications = [
  { range: "milling", title: "Indexable milling cutters", description: "For facing, shoulders or profiles, start with the feature and workpiece material. Compare the cutter diameter, mounting connection and listed insert reference. Send the body model and insert code together so they can be checked as one setup." },
  { range: "turning", title: "Turning, boring and grooving tools", description: "Identify the external or internal operation, holder hand and shank dimensions. For grooves or threads, include the feature width or thread specification. Use the product table to check the holder and its matching insert reference." },
  { range: "holemaking", title: "Indexable U drills and holemaking", description: "Give the required hole diameter and depth, then compare the drill body, connection and insert references. Include the machine and coolant details with your enquiry. Confirm the selected model against its own dimensions rather than the series photograph." },
  { range: "inserts", title: "Carbide insert selection", description: "Share the complete insert model, chipbreaker and grade if known. Add the holder or cutter body, workpiece material and current cutting conditions. A similar outline alone does not establish that two inserts are interchangeable." },
  { range: "tool-system", title: "CNC toolholders and adapters", description: "Start with the machine spindle connection and the tool being clamped. Check clamping size and projection in the model table or drawing, and include coolant requirements. Send the current holder code when requesting a replacement." },
] as const;
