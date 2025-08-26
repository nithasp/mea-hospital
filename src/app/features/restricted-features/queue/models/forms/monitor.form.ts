import { FormControl, Validators } from "@angular/forms";

import { MonitorViewModel } from "../views/monitor.view";

export interface Monitorlist {
	id: FormControl<number | null> | number | null;
	idMonitor: FormControl<string | null> | string | null;
	template: FormControl<number | null> | number | null;

	// Left Side Properties
	leftNurseStation: FormControl<string | null> | string | null;
	leftServicesPoint: FormControl<string[] | null> | string[] | null;
	leftTitleNurseStation: FormControl<string | null> | string | null;
	leftTitleForQueueNo: FormControl<string | null> | string | null;
	leftTitleForServicesPoint: FormControl<string | null> | string | null;
	leftTitleForWaitQueue: FormControl<string | null> | string | null;
	leftTitleForMissQueue: FormControl<string | null> | string | null;
	// sound setting
	leftCallSoundText1: FormControl<string | null> | string | null;
	leftCallSoundText2: FormControl<string | null> | string | null;
	leftCallSoundText3: FormControl<string | null> | string | null;
	leftCallSoundText1TH: FormControl<string | null> | string | null;
	leftCallSoundText2TH: FormControl<string | null> | string | null;
	leftCallSoundText3TH: FormControl<string | null> | string | null;

	// Right Side Properties
	rightNurseStation: FormControl<string | null> | string | null;
	rightServicesPoint: FormControl<string[] | null> | string[] | null;
	rightTitleNurseStation: FormControl<string | null> | string | null;
	rightTitleForQueueNo: FormControl<string | null> | string | null;
	rightTitleForServicesPoint: FormControl<string | null> | string | null;
	rightTitleForWaitQueue: FormControl<string | null> | string | null;
	rightTitleForMissQueue: FormControl<string | null> | string | null;
	// sound setting
	rightCallSoundText1: FormControl<string | null> | string | null;
	rightCallSoundText2: FormControl<string | null> | string | null;
	rightCallSoundText3: FormControl<string | null> | string | null;
	rightCallSoundText1TH: FormControl<string | null> | string | null;
	rightCallSoundText2TH: FormControl<string | null> | string | null;
	rightCallSoundText3TH: FormControl<string | null> | string | null;
}

export class MonitorForm implements Monitorlist {
	id = new FormControl<number | null>(null);
	idMonitor = new FormControl<string | null>(null, { validators: [Validators.required] });
	template = new FormControl<number | null>(null);

	// Left Side Properties
	leftNurseStation = new FormControl<string | null>(null, { validators: [Validators.required] });
	leftServicesPoint = new FormControl<string[] | null>(null, { validators: [Validators.required] });
	leftTitleNurseStation = new FormControl<string | null>(null, { validators: [Validators.required] });
	leftTitleForQueueNo = new FormControl<string | null>(null, { validators: [Validators.required] });
	leftTitleForServicesPoint = new FormControl<string | null>(null, { validators: [Validators.required] });
	leftTitleForWaitQueue = new FormControl<string | null>(null);
	leftTitleForMissQueue = new FormControl<string | null>(null);

	leftCallSoundText1 = new FormControl<string | null>(null);
	leftCallSoundText2 = new FormControl<string | null>(null);
	leftCallSoundText3 = new FormControl<string | null>(null);
	leftCallSoundText1TH = new FormControl<string | null>(null);
	leftCallSoundText2TH = new FormControl<string | null>(null);
	leftCallSoundText3TH = new FormControl<string | null>(null);

	// Right Side Properties
	rightNurseStation = new FormControl<string | null>(null, { validators: [Validators.required] });
	rightServicesPoint = new FormControl<string[] | null>(null, { validators: [Validators.required] });
	rightTitleNurseStation = new FormControl<string | null>(null, { validators: [Validators.required] });
	rightTitleForQueueNo = new FormControl<string | null>(null, { validators: [Validators.required] });
	rightTitleForServicesPoint = new FormControl<string | null>(null, { validators: [Validators.required] });
	rightTitleForWaitQueue = new FormControl<string | null>(null);
	rightTitleForMissQueue = new FormControl<string | null>(null);

	rightCallSoundText1 = new FormControl<string | null>(null);
	rightCallSoundText2 = new FormControl<string | null>(null);
	rightCallSoundText3 = new FormControl<string | null>(null);
	rightCallSoundText1TH = new FormControl<string | null>(null);
	rightCallSoundText2TH = new FormControl<string | null>(null);
	rightCallSoundText3TH = new FormControl<string | null>(null);
}
export class MonitorFormModel implements Monitorlist {
	id: number | null;
	idMonitor: string | null;
	template: number | null;

	// Left Side Properties
	leftNurseStation: string | null;
	leftServicesPoint: string[] | null;
	leftTitleNurseStation: string | null;
	leftTitleForQueueNo: string | null;
	leftTitleForServicesPoint: string | null;
	leftTitleForWaitQueue: string | null;
	leftTitleForMissQueue: string | null;

	leftCallSoundText1: string | null;
	leftCallSoundText2: string | null;
	leftCallSoundText3: string | null;
	leftCallSoundText1TH: string | null;
	leftCallSoundText2TH: string | null;
	leftCallSoundText3TH: string | null;

	// Right Side Properties
	rightNurseStation: string | null;
	rightServicesPoint: string[] | null;
	rightTitleNurseStation: string | null;
	rightTitleForQueueNo: string | null;
	rightTitleForServicesPoint: string | null;
	rightTitleForWaitQueue: string | null;
	rightTitleForMissQueue: string | null;

	rightCallSoundText1: string | null;
	rightCallSoundText2: string | null;
	rightCallSoundText3: string | null;
	rightCallSoundText1TH: string | null;
	rightCallSoundText2TH: string | null;
	rightCallSoundText3TH: string | null;

	static mapform(viewData: MonitorViewModel): MonitorFormModel {
		const formdata = new MonitorFormModel();
		if (viewData.id) formdata.id = viewData.id;
		if (viewData.idMonitor) formdata.idMonitor = viewData.idMonitor;
		formdata.template = viewData.template;

		formdata.leftServicesPoint = viewData.counterLeft ? [String(viewData.counterLeft)] : null;
		formdata.rightServicesPoint = viewData.counterRight ? [String(viewData.counterRight)] : null;
		formdata.leftNurseStation = viewData.typeLeft ? String(viewData.typeLeft) : "";
		formdata.rightNurseStation = viewData.typeRight ? String(viewData.typeRight) : "";

		formdata.leftTitleNurseStation = viewData.nursestationLeft;
		formdata.rightTitleNurseStation = viewData.nursestationRight;
		formdata.leftTitleForQueueNo = viewData.titleforqueuenoLeft;
		formdata.rightTitleForQueueNo = viewData.titleforqueuenoRight;
		formdata.leftTitleForServicesPoint = viewData.titleforcounterLeft;
		formdata.rightTitleForServicesPoint = viewData.titleforcounterRight;

		formdata.leftTitleForWaitQueue = viewData.leftTitleforwaitcallqueueFooter;
		formdata.leftTitleForMissQueue = viewData.leftTitleformissqueueFooter;

		formdata.rightTitleForWaitQueue = viewData.rightTitleforwaitcallqueueFooter;
		formdata.rightTitleForMissQueue = viewData.rightTitleformissqueueFooter;

		formdata.leftCallSoundText1 = viewData.leftCallSoundText1;
		formdata.leftCallSoundText2 = viewData.leftCallSoundText2;
		formdata.leftCallSoundText3 = viewData.leftCallSoundText3;

		formdata.leftCallSoundText1TH = viewData.leftCallSoundText1TH;
		formdata.leftCallSoundText2TH = viewData.leftCallSoundText2TH;
		formdata.leftCallSoundText3TH = viewData.leftCallSoundText3TH;

		formdata.rightCallSoundText1 = viewData.rightCallSoundText1;
		formdata.rightCallSoundText2 = viewData.rightCallSoundText2;
		formdata.rightCallSoundText3 = viewData.rightCallSoundText3;

		formdata.rightCallSoundText1TH = viewData.rightCallSoundText1TH;
		formdata.rightCallSoundText2TH = viewData.rightCallSoundText2TH;
		formdata.rightCallSoundText3TH = viewData.rightCallSoundText3TH;

		return formdata;
	}
}
