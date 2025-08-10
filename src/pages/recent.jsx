"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const RecentPage = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchTools = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/navigation/`);
        const data = await res.json();
        setCategories(data);
      } catch (err) {
        console.error("Error fetching tools:", err);
      }
    };

    fetchTools();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 py-12 px-4 text-white mt-10">
      <div className="max-w-6xl mx-auto">
        <div className="mt-5 mb-8">
          <h1 className="text-xl font-semibold text-indigo-300 uppercase">
            Research from the Lab
          </h1>
          <p className="text-md text-zinc-400 mt-1">
            Popular research items include the web tutorials. These cover how
            to use several open source security tools, the Top 100K WordPress
            Sites Analysis, and the Hacker Tools of Mr Robot for a bit of fun.
            <br />
            <br />
            Information Security is a fast changing field. Techniques of
            attackers are constantly changing, it is necessary to study attack
            methods and adapt when necessary.
          </p>
        </div>

        {categories.map((category) => (
          <div key={category.slug} className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-2">
              {category.name.toLowerCase()}
            </h2>

            {category.subcategories.map((sub) => (
              <div key={sub.slug} className="mb-4 pl-2">
                <h3 className="text-md font-medium text-indigo-300 mb-1">
                  {sub.name.toLowerCase()}
                </h3>

                <div className="space-y-1 pl-2">
                  {sub.tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="flex flex-row items-start gap-3 py-1"
                    >
                      <Link
                        href={`/tool/${tool.slug}`}
                        className="text-sm text-zinc-100 hover:text-indigo-400 whitespace-nowrap"
                      >
                        {tool.title.toLowerCase()}
                      </Link>
                      <p className="text-sm text-zinc-400">
                        {tool.description || "no description provided"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentPage;
