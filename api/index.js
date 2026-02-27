export default async function handler(req, res) {
  // Get the 'id' from the URL (e.g., ?id=1635014240)
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Please provide an id. Example: /api?id=1635014240' });
  }

  try {
    // 1. Fetch the song.link webpage
    const response = await fetch(`https://song.link/i/${id}`);
    const html = await response.text();

    // 2. Extract the JSON block from the HTML using a Regular Expression
    const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    
    if (!match || !match[1]) {
      return res.status(404).json({ error: 'Could not find data on the page.' });
    }

    // 3. Convert the extracted text into a JavaScript JSON object
    const data = JSON.parse(match[1]);

    // 4. Drill down into the JSON to find the sections containing links
    const sections = data.props.pageProps.pageData.sections ||[];
    let spotifyUrl = null;

    // Loop through the sections to find the Spotify link
    for (const section of sections) {
      if (section.links) {
        const spotifyLink = section.links.find(link => link.platform === 'spotify');
        if (spotifyLink) {
          spotifyUrl = spotifyLink.url;
          break; // Stop looking once we found it
        }
      }
    }

    // 5. Return the result
    if (spotifyUrl) {
      return res.status(200).json({ 
        success: true, 
        id: id, 
        spotifyUrl: spotifyUrl 
      });
    } else {
      return res.status(404).json({ error: 'Spotify URL not found for this ID.' });
    }

  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch data.', details: error.message });
  }
                                               }
