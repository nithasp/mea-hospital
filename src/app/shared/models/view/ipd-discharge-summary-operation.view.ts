import { ORRequestViewModel } from "./or-request.view";
import { Person } from "./person.view";

export class IpdDischargeSummaryOperationViewModel {
	operationName: string;
	surgeon: string;
	personDetail: Person;

	static mapFromViewModel(viewData: ORRequestViewModel): Array<IpdDischargeSummaryOperationViewModel> {
		const surgeons: Array<IpdDischargeSummaryOperationViewModel> = [];
		const splittedFirstname = viewData.surgeon_name.split(" ");
		const surgeonFirstName = splittedFirstname.length > 1 ? splittedFirstname.at(1) : splittedFirstname.at(0);

		surgeons.push({
			operationName: viewData.operation,
			surgeon: viewData.surgeon_name,
			personDetail: {
				idUlid: viewData.surgeon_uuid,
				firstName: surgeonFirstName
			} as any
		});

		// for (const surgeon of viewData.co_surgeons) {
		// 	const splittedCoSurgeonFirstname = viewData.surgeon_name.split(" ");
		// 	const coSurgeonFirstName =
		// 		splittedCoSurgeonFirstname.length > 1 ? splittedCoSurgeonFirstname.at(1) : splittedCoSurgeonFirstname.at(0);

		// 	surgeons.push({
		// 		operationName: viewData.operation,
		// 		surgeon: surgeon.co_surgeon_name,
		// 		personDetail: {
		// 			idUlid: surgeon.co_surgeon_uuid,
		// 			firstName: coSurgeonFirstName
		// 		} as any
		// 	});
		// }

		return surgeons;
	}
}
