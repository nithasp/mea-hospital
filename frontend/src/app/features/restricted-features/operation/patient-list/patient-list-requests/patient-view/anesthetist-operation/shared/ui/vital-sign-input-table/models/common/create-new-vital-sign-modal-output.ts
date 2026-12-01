import { ICreateNewVitalSignModalFormValue } from "../forms";

export interface ICreateNewVitalSignModalOutput {
	title: string | null | undefined;
	unit: string | null | undefined;
}

export class CreateNewVitalSignModalOutput {
	static mapFromFormModel({ title, unit }: Partial<ICreateNewVitalSignModalFormValue>): ICreateNewVitalSignModalOutput {
		const output: ICreateNewVitalSignModalOutput = {
			title,
			unit
		};

		return output;
	}
}
