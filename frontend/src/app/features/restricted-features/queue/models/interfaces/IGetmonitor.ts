//response data:getMonitorConfig
export interface IGetmonitor {
	status: string;
	obj_count: number;
	data: IGetmonitordata[];
}
export interface IGetmonitordata {
  id: number;
	mnt_id: string;
	mnt_config: {
		id: string;
		template: number;
		config: IGetmonitorconfig[];
	};
	mnt_createdate: string;
}

export interface IGetmonitorconfig {
	type: number[];
	counter: number[];
	texttitle: string;
	textnum: string;
	textcounter: string;
	textwait: string;
	textmiss: string;
	callsoundtext1: string;
	callsoundtext2: string;
	callsoundtext3: string;
	callsoundthaitext1: string;
	callsoundthaitext2: string;
	callsoundthaitext3: string;
}
