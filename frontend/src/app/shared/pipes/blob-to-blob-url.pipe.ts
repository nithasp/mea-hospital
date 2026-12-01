import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "blobToBlobUrl",
	standalone: true
})
export class BlobToBlobUrlPipe implements PipeTransform {
	transform(value: Blob): any {
		return URL.createObjectURL(value);
	}
}
