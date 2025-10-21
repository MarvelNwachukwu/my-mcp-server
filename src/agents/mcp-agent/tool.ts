import z from "zod";
import { getRootAgent } from "../agent.js";
import { FullMessage, LlmRequest } from "@iqai/adk";
import { WeatherService } from "../../services/weather-service.js";
import dedent from "dedent";

/**
 * Zod schema for weather tool parameters.
 * Validates that the city parameter is a non-empty string.
 */
const weatherToolParams = z.object({
  city: z.string().min(1).describe("The name of the city to get weather for"),
});

type WeatherToolParams = z.infer<typeof weatherToolParams>;

export const agentTools = [
  {
    name: "ASK_AGENT",
    description: "Ask the AI agent for help",
    parameters: z.object({
      message: z.string().describe("Your question or request"),
    }),
    execute: async (params: { message: string | FullMessage | LlmRequest }) => {
      const { runner } = await getRootAgent();
      return await runner.ask(params.message);
    },
  },
  {
    name: "GET_WEATHER",
    description: "Get the current weather conditions for a specified city",
    parameters: weatherToolParams,
    execute: async (params: WeatherToolParams) => {
      const weatherService = new WeatherService();

      try {
        const weatherData = await weatherService.getWeatherByCity(params.city);

        return dedent`
          Weather for ${weatherData.location}:
  
          Temperature: ${weatherData.temperature}°C
          Feels like: ${weatherData.feelsLike}°C
          Condition: ${weatherData.condition} (${weatherData.description})
          Humidity: ${weatherData.humidity}%
          Wind speed: ${weatherData.windSpeed} m/s
        `;
      } catch (error) {
        if (error instanceof Error) {
          if (error.message.includes("API key")) {
            return "Error: Weather API key is not configured. Please set the OPENWEATHER_API_KEY environment variable.";
          }
          return `Error fetching weather data: ${error.message}`;
        }
        return "An unknown error occurred while fetching weather data";
      }
    },
  },
] as const;
