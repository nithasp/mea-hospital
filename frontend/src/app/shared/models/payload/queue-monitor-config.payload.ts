import { MonitorFormModel } from "src/app/features/restricted-features/queue/models/forms/monitor.form";

export class QueueStationPayload {
	id: number | null;
	idMonitor: string | null;
	template: number;
	config: Array<{
		type: string[];
		counter: string[];
		texttitle: string;
		textnum: string;
		textcounter: string;
		textwait: string;
		textmiss: string;
		callsoundtext1: string | null;
		callsoundtext2: string | null;
		callsoundtext3: string | null;
		callsoundthaitext1: string | null;
		callsoundthaitext2: string | null;
		callsoundthaitext3: string | null;
	}>;

	static mapFromFormModel(formModel: MonitorFormModel): QueueStationPayload {
		const payload = new QueueStationPayload();
		payload.id = Number(formModel.id) || null;
		payload.idMonitor = formModel.idMonitor;
		payload.template = formModel.template || 0;

		payload.config = [];
		if (formModel.template === 1 || formModel.template === 2) {
			payload.config = [
				// Left Side Configuration
				{
					type: Array.isArray(formModel.leftNurseStation)
						? formModel.leftNurseStation.map(String)
						: [formModel.leftNurseStation || ""],
					counter: formModel.leftServicesPoint || [],
					texttitle: formModel.leftTitleNurseStation || "",
					textnum: formModel.leftTitleForQueueNo!,
					textcounter: formModel.leftTitleForServicesPoint!,
					textwait: formModel.leftTitleForWaitQueue || "",
					textmiss: formModel.leftTitleForMissQueue || "",

					callsoundtext1: formModel.leftCallSoundText1,
					callsoundtext2: formModel.leftCallSoundText2,
					callsoundtext3: formModel.leftCallSoundText3,
					callsoundthaitext1: formModel.leftCallSoundText1TH,
					callsoundthaitext2: formModel.leftCallSoundText2TH,
					callsoundthaitext3: formModel.leftCallSoundText3TH
				},
				// Right Side Configuration
				{
					type: Array.isArray(formModel.rightNurseStation)
						? formModel.rightNurseStation.map(String)
						: [formModel.rightNurseStation || ""],
					counter: formModel.rightServicesPoint || [],
					texttitle: formModel.rightTitleNurseStation || "",
					textnum: formModel.rightTitleForQueueNo!,
					textcounter: formModel.rightTitleForServicesPoint!,
					textwait: formModel.rightTitleForWaitQueue || "",
					textmiss: formModel.rightTitleForMissQueue || "",
					callsoundtext1: formModel.rightCallSoundText1,
					callsoundtext2: formModel.rightCallSoundText2,
					callsoundtext3: formModel.rightCallSoundText3,
					callsoundthaitext1: formModel.rightCallSoundText1TH,
					callsoundthaitext2: formModel.rightCallSoundText2TH,
					callsoundthaitext3: formModel.rightCallSoundText3TH
				}
			];
		}

		if (formModel.template === 3 || formModel.template === 4) {
			// one Side Configuration
			payload.config = [
				{
					type: Array.isArray(formModel.leftNurseStation)
						? formModel.leftNurseStation.map(String)
						: [formModel.leftNurseStation || ""],
					counter: formModel.leftServicesPoint || [],
					texttitle: formModel.leftTitleNurseStation || "",
					textnum: formModel.leftTitleForQueueNo!,
					textcounter: formModel.leftTitleForServicesPoint!,
					textwait: formModel.leftTitleForWaitQueue || "",
					textmiss: formModel.leftTitleForMissQueue || "",

					callsoundtext1: formModel.leftCallSoundText1,
					callsoundtext2: formModel.leftCallSoundText2,
					callsoundtext3: formModel.leftCallSoundText3,
					callsoundthaitext1: formModel.leftCallSoundText1TH,
					callsoundthaitext2: formModel.leftCallSoundText2TH,
					callsoundthaitext3: formModel.leftCallSoundText3TH
				}
			];
		}
		return payload;
	}
}
