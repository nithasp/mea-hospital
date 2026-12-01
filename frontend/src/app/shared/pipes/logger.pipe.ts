import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "logger",
  standalone: true
})
export class LoggerPipe implements PipeTransform {
	transform(value: any): void {
		console.log({value});
	}
}
