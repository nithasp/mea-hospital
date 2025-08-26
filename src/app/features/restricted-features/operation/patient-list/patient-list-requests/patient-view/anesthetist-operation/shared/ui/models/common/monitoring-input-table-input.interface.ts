export interface IMonitoringInputTableInput {
	times: (string | null)[];
	dataList: {
		data: string;
		values: (number | null)[];
	}[];
}
