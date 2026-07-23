const parseGeminiJson = (text) => {
  try {
    // Attempt to extract JSON from markdown code blocks or general text
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    let jsonString = text;
    if (jsonMatch && jsonMatch[1]) {
      jsonString = jsonMatch[1];
    } else {
      // Try finding the first '{' or '[' and the last '}' or ']'
      const firstCurly = text.indexOf('{');
      const lastCurly = text.lastIndexOf('}');
      const firstSquare = text.indexOf('[');
      const lastSquare = text.lastIndexOf(']');
      
      let startIdx = -1;
      let endIdx = -1;
      
      if (firstCurly !== -1 && lastCurly !== -1 && (firstSquare === -1 || firstCurly < firstSquare)) {
        startIdx = firstCurly;
        endIdx = lastCurly;
      } else if (firstSquare !== -1 && lastSquare !== -1) {
        startIdx = firstSquare;
        endIdx = lastSquare;
      }
      
      if (startIdx !== -1 && endIdx !== -1) {
        jsonString = text.substring(startIdx, endIdx + 1);
      }
    }
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Failed to parse Gemini JSON:', error);
    throw new Error('Failed to parse AI response as JSON');
  }
};

module.exports = parseGeminiJson;
