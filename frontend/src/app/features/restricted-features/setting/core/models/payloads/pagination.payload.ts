import { ICommonFilters } from "../../interfaces/base/IFilters";

export class PaginationPayload {
	word: string | null;

	static mapFromFormModel(formData: ICommonFilters): PaginationPayload {
		const payload = new PaginationPayload();
		payload.word = formData.word ?? "";
		return payload;
	}
}
