import { FormGroup } from "@angular/forms";
import { IPrFavoriteForm } from "../forms/pr-favorite.form";

export class PrFavoritePayload {
	static mapFromFormModel(formData: FormGroup<IPrFavoriteForm>["value"]) {
		const payload: PrFavoritePayload = new PrFavoritePayload();

		return payload;
	}
}
