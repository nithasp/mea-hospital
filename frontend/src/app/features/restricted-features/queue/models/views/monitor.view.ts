import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IGetmonitordata } from "../interfaces/IGetmonitor";

export class MonitorViewModel extends ConcurrencyRequest {
	runnumber: number;
	id: number;
	idMonitor: string;
	template: number;
	counterLeft: number[];
	counterRight: number[];
	typeLeft: number[];
	typeRight: number[];
	nursestationLeft: string;
	nursestationRight: string;
	titleforqueuenoLeft: string;
	titleforqueuenoRight: string;
	titleforcounterLeft: string;
	titleforcounterRight: string;

	leftTitleforwaitcallqueueFooter: string;
	leftTitleformissqueueFooter: string;

	rightTitleforwaitcallqueueFooter: string;
	rightTitleformissqueueFooter: string;

	leftCallSoundText1: string | null;
	leftCallSoundText2: string | null;
	leftCallSoundText3: string | null;
	leftCallSoundText1TH: string | null;
	leftCallSoundText2TH: string | null;
	leftCallSoundText3TH: string | null;

	rightCallSoundText1: string | null;
	rightCallSoundText2: string | null;
	rightCallSoundText3: string | null;
	rightCallSoundText1TH: string | null;
	rightCallSoundText2TH: string | null;
	rightCallSoundText3TH: string | null;

	static mapFromHttpModel(httpData: IGetmonitordata, index: number): MonitorViewModel {
		const viewData = new MonitorViewModel();
		viewData.runnumber = index;
		viewData.id = httpData?.id;
		viewData.idMonitor = httpData?.mnt_id;
		viewData.template = httpData?.mnt_config?.template;
		viewData.counterLeft = httpData?.mnt_config?.config[0]?.counter;
		viewData.counterRight = httpData?.mnt_config?.config[1]?.counter;
		viewData.typeLeft = httpData?.mnt_config?.config[0]?.type;
		viewData.typeRight = httpData?.mnt_config?.config[1]?.type;
		viewData.nursestationLeft = httpData?.mnt_config?.config[0]?.texttitle;
		viewData.nursestationRight = httpData?.mnt_config?.config[1]?.texttitle;
		viewData.titleforqueuenoLeft = httpData?.mnt_config?.config[0]?.textnum;
		viewData.titleforqueuenoRight = httpData?.mnt_config?.config[1]?.textnum;
		viewData.titleforcounterLeft = httpData?.mnt_config?.config[0]?.textcounter;
		viewData.titleforcounterRight = httpData?.mnt_config?.config[1]?.textcounter;

		viewData.leftTitleforwaitcallqueueFooter = httpData?.mnt_config?.config[0]?.textwait;
		viewData.leftTitleformissqueueFooter = httpData?.mnt_config?.config[0]?.textmiss;

		viewData.leftCallSoundText1 = httpData?.mnt_config?.config[0]?.callsoundtext1;
		viewData.leftCallSoundText2 = httpData?.mnt_config?.config[0]?.callsoundtext2;
		viewData.leftCallSoundText3 = httpData?.mnt_config?.config[0]?.callsoundtext3;

		viewData.leftCallSoundText1TH = httpData?.mnt_config?.config[0]?.callsoundthaitext1;
		viewData.leftCallSoundText2TH = httpData?.mnt_config?.config[0]?.callsoundthaitext2;
		viewData.leftCallSoundText3TH = httpData?.mnt_config?.config[0]?.callsoundthaitext3;

		viewData.rightTitleforwaitcallqueueFooter = httpData?.mnt_config?.config[1]?.textwait;
		viewData.rightTitleformissqueueFooter = httpData?.mnt_config?.config[1]?.textmiss;

		viewData.rightCallSoundText1 = httpData?.mnt_config?.config[1]?.callsoundtext1;
		viewData.rightCallSoundText2 = httpData?.mnt_config?.config[1]?.callsoundtext2;
		viewData.rightCallSoundText3 = httpData?.mnt_config?.config[1]?.callsoundtext3;

		viewData.rightCallSoundText1TH = httpData?.mnt_config?.config[1]?.callsoundthaitext1;
		viewData.rightCallSoundText2TH = httpData?.mnt_config?.config[1]?.callsoundthaitext2;
		viewData.rightCallSoundText3TH = httpData?.mnt_config?.config[1]?.callsoundthaitext3;

		return viewData;
	}
}
