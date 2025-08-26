export interface IDevice {
	created_date: string;
	device: IDeviceDetail;
	expense_account: number;
	id: number;
	receipt_date: string;
	updated_date: string;
}

export interface IDeviceDetail {
	createdDate: string;
	device_amount: number;
	device_code: string;
	device_name: string;
	id: number;
	updatedDate: string;
	withdrawal_cycle: number;
}
